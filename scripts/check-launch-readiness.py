#!/usr/bin/env python3
"""Read-only preflight. Does not apply migrations, create accounts or enable payments.
Run with --network to probe the configured Supabase endpoint and the media source.
Exit 2 means launch blockers remain; exit 0 is not an independent security audit.
"""
import argparse,json,os,subprocess,sys,urllib.request,urllib.error
from datetime import datetime,timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--network',action='store_true')
args=parser.parse_args()
config={}
for filename in ['.env','.env.local']:
 path=ROOT/filename
 if path.exists():
  for line in path.read_text().splitlines():
   key,sep,value=line.partition('=')
   if sep and key.strip() in ['NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY','SUPABASE_SECRET_KEY','SUPABASE_SERVICE_ROLE_KEY']:
    config[key.strip()]=value.strip().strip('"\'')
config.update(os.environ)
checks=[]
def check(name,status,evidence,needed):
 checks.append({'item':name,'status':status,'evidence':evidence,'next_step':needed})
version=json.loads((ROOT/'package.json').read_text())['version']
node=subprocess.check_output(['node','--version'],text=True).strip()
check('Node 24+', 'pass' if int(node[1:].split('.')[0])>=24 else 'blocked',node,'Hospedagem deve manter Node24+ ativo.')
check('Build de produção','pass' if (ROOT/'.next/BUILD_ID').exists() else 'blocked','BUILD_ID presente' if (ROOT/'.next/BUILD_ID').exists() else 'Build ausente','Executar npm run build e os testes.')
site=config.get('NEXT_PUBLIC_SITE_URL','')
site_ready=site.startswith('https://') and '.invalid' not in site and 'localhost' not in site and '--preview.' not in site
check('Domínio público canônico','configured' if site_ready else 'blocked','Origem HTTPS configurada' if site_ready else 'Origem pública de produção não configurada','Definir domínio, HTTPS, NEXT_PUBLIC_SITE_URL e redirects; configurar antes do build.')
route=(ROOT/'src/app/api/game/route.ts').read_text()
account_adapter='verifiedPlayer(req)' in route and 'getAccountStore().request(player' in route
cookie_game=not account_adapter
check('Conta vinculada ao progresso','implemented' if account_adapter else 'blocked','API valida Auth no servidor e persiste via RPC PostgreSQL; opção local separada' if account_adapter else 'Adaptador autenticado não localizado','Aplicar instalação/migration e executar testes hospedados de duas contas/dispositivos e RLS.')
check('Hospedagem e worker','review','Vercel exige conta e PostgreSQL; rota interna de tick requer CRON_SECRET; Node contínuo pode usar MOTOR_ACCOUNT_WORKER=1','Configurar domínio, secrets e agendador real; verificar tarefas com navegador fechado. Preview Cloud não é produção permanente.')
check('Backup e restauração','review','Testes locais e backup manual não comprovam operação automática','Agendar backup externo e ensaiar restauração em ambiente separado, com evidências.')
check('Proteção de abuso e monitoramento','review','Rate limit durável por conta implementado; gateway/IP e carga pública ainda não homologados','Configurar limite no gateway/IP/conta, alertas e logs operacionais; homologar a carga esperada.')
photos=json.loads((ROOT/'src/game/photos.json').read_text())
check('Catálogo fotográfico','pass' if len(photos)==100 else 'blocked',f'{len(photos)}/100 modelos com foto licenciada no manifesto','Obter fotos da geração/versão correta, créditos e licença; editar para arte de jogo e revisar cada modelo.')
check('Termos, privacidade e suporte','review','Documentos atuais são provisórios e faltam dados operacionais do controlador','Definir responsável, contato, canal de direitos LGPD, retenção e suporte, e revisar para publicação.')
check('Pagamentos','deferred','Checkout e webhook não implementados; não há cobrança ativa','Não bloqueia validação gratuita. Exigir homologação de assinatura, webhook e cancelamento antes de vender planos.')
check('Novos mercados','deferred','Imóveis, barcos e aquisição de empresas são fases planejadas','Comunicar escopo automotivo atual; não anunciar esses módulos como disponíveis.')
if args.network:
 def probe(url,headers):
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=10) as response:return response.status
  except urllib.error.HTTPError as error:return error.code
  except urllib.error.URLError as error:return 'proxy_403' if '403' in str(error.reason) else 'unreachable'
  except Exception:return 'unreachable'
 url=config.get('NEXT_PUBLIC_SUPABASE_URL','');key=config.get('NEXT_PUBLIC_SUPABASE_ANON_KEY','')
 if url and key:
  status=probe(url.rstrip('/')+'/auth/v1/settings',{'apikey':key})
  check('Conectividade Supabase','reachable' if status==200 else 'unverified',f'HTTP {status}; consulta somente leitura, sem testar login','HTTP200 não comprova migrations, RLS, recuperação de senha ou integração do jogo; validar esses fluxos separadamente.')
 else:check('Conectividade Supabase','unverified','Variáveis públicas incompletas','Configurar projeto de homologação e testar Auth; não registrar segredos nos relatórios.')
 secret=config.get('SUPABASE_SECRET_KEY') or config.get('SUPABASE_SERVICE_ROLE_KEY')
 if url and secret:
  try:
   req=urllib.request.Request(url.rstrip('/')+'/rest/v1/rpc/account_health_v2',data=b'{}',headers={'apikey':secret,'Authorization':'Bearer '+secret,'Content-Type':'application/json'})
   with urllib.request.urlopen(req,timeout=15) as response:
    body=json.load(response);ready=body.get('protocol')==1 and body.get('ready') is True
   check('Estrutura Supabase da conta','pass' if ready else 'blocked','RPC de saúde respondeu com protocolo esperado' if ready else 'Protocolo não reconhecido','RPC não comprova RLS/fluxo completo; executar homologação hospedada.')
  except Exception:
   check('Estrutura Supabase da conta','blocked','RPC de saúde indisponível; chave não registrada no relatório','Verificar conexão, segredo e migrations no projeto correto. HEAD204 não comprova estrutura.')
 else:check('Estrutura Supabase da conta','blocked','Configuração do servidor incompleta','Definir SUPABASE_SECRET_KEY exclusivamente no servidor e executar migrations necessárias.')
 status=probe('https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=File:Example.jpg',{'User-Agent':'MotorEmpire/0.6 readiness'})
 check('Acesso à fonte de imagens','reachable' if status==200 else 'unverified',f'HTTP {status}','Se bloqueado, aplicar a liberação de commons.wikimedia.org e upload.wikimedia.org no ambiente.')
print(json.dumps({'version':version,'checked_at':datetime.now(timezone.utc).isoformat(),'verdict':'not_ready_for_public_accounts' if cookie_game else 'manual_review_required','checks':checks},ensure_ascii=False,indent=2))
sys.exit(2 if any(c['status']=='blocked' for c in checks) else 0)
