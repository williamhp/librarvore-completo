# Conexão local com TiDB Cloud

A instância `Librarvore-java` usa o endpoint público do TiDB Cloud. Configure as variáveis no mesmo terminal Git Bash em que iniciar o Maven, ou na configuração de execução da IDE:

```bash
export SPRING_PROFILES_ACTIVE=prod
export DB_HOST=gateway01.sa-east-1.prod.aws.tidbcloud.com
export DB_PORT=4000
export DB_NAME=librarvore_d
export DB_USER=rUXAKjVmskLqdRt.root
export DB_PASSWORD='<senha-da-instancia>'
```

O username mostrado no console TiDB para essa instância é `rUXAKjVmskLqdRt.root`; a ordem está correta (`prefixo.usuario`). A senha deve ser a senha atual definida em **Connect / Reset Password**. Se a senha publicada anteriormente já foi rotacionada, use a nova senha.

Confirme sem mostrar a senha:

```bash
printf 'DB_USER=<%s>\nDB_HOST=<%s>\nDB_NAME=<%s>\n' "$DB_USER" "$DB_HOST" "$DB_NAME"
```

A saída esperada é username `rUXAKjVmskLqdRt.root`, host `gateway01.sa-east-1.prod.aws.tidbcloud.com` e database `librarvore_d`. Em seguida, ainda no mesmo terminal:

```bash

./mvnw spring-boot:run
```

A imagem do console solicita TLS e oferece um certificado CA para baixar. O perfil `prod` usa `sslMode=VERIFY_IDENTITY`, que valida TLS e o hostname. Se a execução avançar para erro de certificado, importe o CA baixado para um truststore JKS/PKCS12 e informe `javax.net.ssl.trustStore`, `javax.net.ssl.trustStoreType` e `javax.net.ssl.trustStorePassword` via `JAVA_TOOL_OPTIONS`.

O guia nunca deve conter a senha real. Não use `sys`: a instância mostra o schema `librarvore_d`.

## Catálogo de livros

O perfil `prod` conecta usando `DB_HOST`, `DB_PORT` e `DB_NAME` (ou uma URL completa em `DB_URL`). No início, o backend importa e atualiza os registros de `titulos` para a tabela usada pela API, `livros`, usando o ISBN para evitar duplicações. Editora, `copyright` (ano), páginas, ISBN, categoria e sinopse são sincronizados para os detalhes exibidos no acervo.

Para fazer a sincronização diretamente pelo MySQL Workbench, abra e execute `backend/scripts/sincronizar-titulos-para-livros.sql` com o schema `librarvore_d` selecionado. Se as colunas de metadados não existirem em `livros`, descomente e execute primeiro o `ALTER TABLE` indicado no topo do script; execute-o somente uma vez. A sincronização atualiza os livros existentes por ISBN ou título/autor, insere os que faltam e mostra as contagens. A parte de sincronização pode ser executada novamente sem duplicar os mesmos títulos.

## Redefinir senha

Para permitir redefinição por e-mail, configure as variáveis SMTP no ambiente do backend antes de iniciá-lo:

```text
APP_MAIL_ENABLED=true
SMTP_HOST=<servidor SMTP>
SMTP_PORT=<porta SMTP>
SMTP_USERNAME=<usuário SMTP>
SMTP_PASSWORD=<senha ou senha de aplicativo SMTP>
SMTP_FROM=<endereço remetente autorizado>
SMTP_AUTH=true
SMTP_STARTTLS=true
FRONTEND_URL=<endereço público do frontend>
```

Mantenha as credenciais fora do repositório. O usuário informa o e-mail na página **Esqueceu sua senha?** e recebe um link temporário para abrir a página de nova senha. O link expira em 30 minutos, só pode ser usado uma vez e nunca é exibido no terminal. A troca de senha autenticada também está disponível em **Configurações**.
