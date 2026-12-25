# Soma • Mixer de sons ambientes

Crie uma paisagem sonora para estudar, trabalhar ou descansar. Comece com **Fim de tarde**, ajuste a chuva, adicione ondas do mar e salve sua combinação pelo coração.

![Tela do Soma com o ambiente Fim de tarde](preview.png)

## Recursos

- Oito sons sintetizados no navegador, com volumes individuais e controle geral.
- Quatro ambientes prontos, combinações aleatórias e restauração do ambiente atual.
- Favoritos nomeados e salvos no navegador com localStorage.
- Temporizador de 15, 30, 45 ou 60 minutos que inicia a reprodução e a pausa ao final.
- Interface responsiva com ilustração procedural em Canvas.

## Execução local

Com Node.js 24 e npm instalados, abra o terminal na pasta que contém package.json e execute

```sh
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite. Para testar a versão de produção, execute

```sh
npm run build
npm run preview
```

## Como funciona

O componente React em `src/main.jsx` mantém o estado do mixer e sincroniza os controles com a Web Audio API. Em `src/audio.js`, filtros de ruído e oscilação de frequência simulam chuva, vento, pássaros e outros sons. Cada camada gera um buffer de 24 segundos no primeiro uso. A reprodução reutiliza esses buffers em loop e ajusta os volumes gradualmente para evitar estalos.

Em `src/landscape.js`, uma sequência pseudoaleatória com semente fixa desenha montanhas, árvores e reflexos. Cada ambiente mantém a mesma paisagem ao ser selecionado novamente.

Os favoritos ficam disponíveis apenas no navegador e na origem em que foram salvos. O temporizador depende da execução da página e pode sofrer atraso se o dispositivo suspender a aba.

## Publicação no GitHub Pages

1. Crie um repositório vazio no GitHub com o nome soma.
2. Na pasta do projeto, substitua SEU_USUARIO pelo seu usuário e execute

```sh
git init -b main
git add .
git commit -m "Adiciona Soma, mixer de sons ambientes"
git remote add origin https://github.com/SEU_USUARIO/soma.git
git push -u origin main
```

3. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**.
4. Em **Actions → Publicar no GitHub Pages**, clique em **Run workflow** e escolha main. O endereço publicado aparecerá no resumo da execução. Os próximos envios para main publicam automaticamente.

## Verificação manual

- Reproduza o ambiente, mude os volumes, silencie e reative o áudio.
- Salve um mix com nome próprio, recarregue a página e selecione o mix em Favoritos.
- Inicie o temporizador, confira a contagem e teste o cancelamento.
- Teste o layout em tela estreita e a navegação pelo teclado.
