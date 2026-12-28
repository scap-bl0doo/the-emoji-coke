<div align="center">

<a href="https://scap-bl0doo.github.io/the-emoji-coke/"><img src="docs/cover.png" alt="The Emoji Coke! Copo em relevo entre emojis e um hambúrguer em 3D" width="100%"></a>

# The Emoji Coke!

**Um copo, dois alimentos e seis combinações para descobrir.**

[**Abrir a experiência**](https://scap-bl0doo.github.io/the-emoji-coke/) · [**Jogar agora**](https://scap-bl0doo.github.io/the-emoji-coke/#combos) · [Explorar a cena 3D](src/scene.js)

</div>

## Do teclado para a mão

<img align="right" width="43%" src="docs/emoji.gif" alt="Trecho da campanha em que a câmera encontra o copo entre os emojis">

A campanha da Coca-Cola transformou o emoji 🥤 em um copo de verdade. Neste projeto de portfólio, o caminho se inverte. O copo volta à tela como um objeto que você pode girar e combinar com outros emojis.

A faixa vermelha, o canudo dobrado e o relevo da marca foram reconstruídos em Three.js. Arraste o copo ou use as setas do teclado para ver como a luz muda sobre as letras.

<br clear="all">

## Decifre o combo

[![Teclado de sete emojis e combo de hambúrguer, Coca-Cola e fritas em 3D](docs/game.png)](https://scap-bl0doo.github.io/the-emoji-coke/#combos)

<img align="right" width="26%" src="docs/coupon.png" alt="Versão móvel com pipoca, Coca-Cola, cachorro-quente e cupom de cinema">

Escolha o copo e dois alimentos em qualquer ordem. Cada escolha acrescenta um modelo à cena. Para trocar um ingrediente, toque nele de novo.

Quando a combinação funciona, os três objetos giram e revelam um cupom colecionável. A primeira pista para quem quer começar pelo cinema é simples. Um ingrediente estoura na panela e o outro vem no pão.

Os seis cupons ficam salvos no navegador. Abra **Meus cupons** para rever as combinações que já encontrou.

**Os cupons são fictícios e não têm validade comercial.** As receitas incluem variações criadas para este projeto.

<br clear="all">

## Por dentro da experiência

| Parte | Implementação |
| --- | --- |
| [Modelagem e luz](src/scene.js) | O relevo do copo nasce do deslocamento dos vértices da faixa. Os mesmos modelos geram as miniaturas do teclado e a prévia do combo. |
| [Jogo](game.js) | A validação aceita qualquer ordem dos três itens. A coleção usa o armazenamento local do navegador. |
| [Movimento](app.js) | A rolagem desloca as camadas em velocidades diferentes. A página respeita a preferência de movimento reduzido e oferece uma pausa manual. |
| [Direção visual](style.css) | Tipografia Unbounded e DM Sans, retículas, órbitas e uma composição que se reorganiza no celular. |

O filme completo e três trechos curtos estão disponíveis na página. Em dispositivos sem WebGL 2, o copo tem uma imagem alternativa e o jogo continua disponível com os emojis do sistema.

## Executar localmente

Abra o arquivo `index.html` após baixar o projeto. A versão compilada já está incluída. Para alterar os modelos, use Node.js e npm.

```sh
git clone https://github.com/scap-bl0doo/the-emoji-coke.git
cd the-emoji-coke
npm ci
npm run build
```

Edite [src/scene.js](src/scene.js) e execute `npm run build` novamente para atualizar o arquivo `scene.js` publicado no GitHub Pages.

## Créditos

Projeto independente de portfólio de [@scap-bl0doo](https://github.com/scap-bl0doo), inspirado na campanha **The Emoji Coke!**. O filme, as artes da campanha, os logotipos e os resultados apresentados pertencem aos respectivos titulares. As métricas são as informadas no filme original.

Este projeto não representa um canal oficial da Coca-Cola, Burger King, Maestro Pizza, Texas Chicken ou AMC Theatres.

[Licenças do Three.js e das fontes](assets/licenses.txt) · [Voltar à experiência](https://scap-bl0doo.github.io/the-emoji-coke/)
