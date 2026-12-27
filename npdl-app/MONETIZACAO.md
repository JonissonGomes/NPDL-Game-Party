# Monetização e jogos da festa

## O que está disponível

- Nove desafios locais em **Jogos da festa**, com pontuação e pódio.
- Festa instantânea, temas favoritos e três temas sazonais gratuitos.
- Coleção de carinhas e medalhas por partidas extras concluídas.
- Compartilhamento do pódio em PNG.
- Banner AdMob no final do menu inicial. Partidas e turnos não exibem anúncios.
- Compras únicas dos pacotes Cinema Extra e Brasil Extra. Festa Plus inclui os dois e remove o banner.
- Restauração pela loja e armazenamento local das compras para jogar offline.

## Configuração AdMob

1. Cadastre o aplicativo no AdMob e crie uma unidade de banner para cada plataforma usada.
2. Substitua os IDs de exemplo em `app.json` pelos IDs de aplicativo do AdMob, no formato `ca-app-pub-…~…`.
3. Preencha `BANNER_UNITS` em `src/monetization/CommerceProvider.tsx` com os IDs das unidades, no formato `ca-app-pub-…/…`. Valores vazios usam a unidade de teste do Google.
4. Configure as mensagens necessárias em **Privacidade e mensagens** no AdMob. O app consulta o UMP e só solicita anúncios quando `canRequestAds` permite.
5. Gere uma nova compilação nativa após alterar os IDs. Verifique as declarações de público, privacidade e tratamento infantil nas lojas antes de publicar.

O app solicita anúncios de classificação G, não personalizados, com tratamento infantil e de menor de idade de consentimento. A configuração deve ser revisada conforme o público real e as regras aplicáveis. O banner pode ficar indisponível sem conexão ou sem consentimento aplicável.

## Configuração das compras

Cadastre os seguintes produtos **não consumíveis** no Google Play Console e no App Store Connect, com os mesmos identificadores do arquivo `src/monetization/catalog.ts`.

| ID | Produto |
| --- | --- |
| `pack_cinema_extra` | Cinema Extra |
| `pack_brasil_extra` | Brasil Extra |
| `festa_plus` | Festa Plus |

Defina os preços nas lojas. A interface exibe o preço localizado retornado pela loja. Use contas de teste das lojas para testar compra, cancelamento e restauração. A compra exige conexão e disponibilidade da loja.

A implementação atual usa os resultados da loja e mantém uma cópia local das permissões. Para lançamento comercial, avalie validação de recibos em servidor e tratamento de reembolsos entre dispositivos. A restauração manual consulta novamente as compras da conta.

## Referências

- [Política de famílias do Google Play](https://support.google.com/googleplay/android-developer/answer/9893335)
- [AdMob e famílias](https://support.google.com/admob/answer/6223431)
- [Consentimento UMP](https://developers.google.com/admob/android/privacy)
- [Pagamentos do Google Play](https://support.google.com/googleplay/android-developer/answer/9858738)
- [Diretrizes da App Store](https://developer.apple.com/app-store/review/guidelines/)
