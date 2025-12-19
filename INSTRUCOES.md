# Como Rodar o Odecam Visual Studio

Identificamos que o **Node.js** não está instalado ou reconhecido no seu computador. Este projeto é uma aplicação moderna em **React/TypeScript**, e não um site HTML simples, por isso ele precisa do Node.js para "traduzir" o código para o navegador.

## 1. Instalar o Node.js (Essencial)
O primeiro passo é instalar o ambiente de execução:

1. Acesse o site oficial: [https://nodejs.org/](https://nodejs.org/)
2. Baixe a versão **LTS** (Recomendada).
3. Instale o programa (apenas clique em "Next" até finalizar).
4. **IMPORTANTE:** Após instalar, reinicie o seu computador (ou feche e abra o VS Code/Terminal) para que o comando funcione.

## 2. Iniciar o Projeto
Após instalar o Node.js e reiniciar, siga estes passos para abrir o aplicativo:

1. Abra o terminal na pasta do projeto.
2. Digite o seguinte comando para baixar as ferramentas necessárias (só precisa fazer uma vez):
   ```bash
   npm install
   ```
3. Depois, inicie o aplicativo com:
   ```bash
   npm run dev
   ```
4. O terminal mostrará um link (geralmente `http://localhost:5173`). Segure `Ctrl` e clique nele para abrir no Chrome.

**Nota:** Tentar abrir o arquivo `index.html` diretamente ou usar extensões de preview de HTML simples **não vai funcionar** porque o navegador não entende o código TypeScript/React diretamente. É necessário usar os comandos acima.
