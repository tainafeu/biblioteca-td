# Biblioteca T&D

App de catálogo do acervo pessoal de livros de Tainá e Douglas. Funciona no navegador e pode ser instalado na tela inicial do iPhone ou no Windows (Chrome/Edge → "Instalar app").

Endereço: https://tainafeu.github.io/biblioteca-td/

## Como funciona

- **Código:** este repositório, publicado pelo GitHub Pages (branch `main`, pasta raiz).
- **Dados:** Firebase, projeto `biblioteca-td`, plano gratuito Spark. Os livros ficam no Firestore, com cache offline (`persistentLocalCache`): dá para usar sem internet e tudo sincroniza quando a conexão volta.
- **Login:** e-mail e senha (Firebase Authentication). Só `taina.feu@gmail.com` e `douglasturbay@gmail.com` têm acesso, pela regra do Firestore e pela lista `ACCESS` em `index.html`.
- **Leitor de código:** câmera ao vivo. Usa `BarcodeDetector` quando o navegador tem (Android/Chrome) e ZXing (`@zxing/library` 0.21.3) no iPhone. Lê o EAN-13 do ISBN e o QR das etiquetas.
- **Busca de dados por ISBN:** BrasilAPI (CBL, Mercado Editorial…), depois Google Livros e Open Library para o que faltar. Só preenche campos vazios.
- **Capas:** `capaUrl` (link vindo da busca) ou `capa` (foto enviada, reduzida para 320 px em JPEG dentro do próprio documento, para não precisar do Cloud Storage, que exige o plano pago).

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app inteiro (HTML, CSS e JS num arquivo só) |
| `firebase-config.js` | Configuração pública do projeto Firebase |
| `sw.js` | Service worker: guarda o app no aparelho para abrir offline. **Ao publicar mudanças, aumente `CACHE` (td-v1 → td-v2…)** |
| `manifest.json`, `icon-*.png` | Instalação como app |
| `acervo.json` | Importação inicial da planilha antiga (400 livros). Apagar depois de importado |

## Modelo de dados (Firestore)

- `livros/{codigo}`: um documento por exemplar, com id igual ao código (`TD-0001`…). Campos: `codigo, titulo, subtitulo, autores, isbn, editora, ano, edicao, paginas, idioma, tradutor, categoria, tags[], serie, volume, formato (Físico/E-book/Audiobook), acabamento, conservacao, autografado, primeira, origem {tipo: Compra|Presente|Clube, loja, quem, ocasiao, clube, kit, data, preco, estado}, local, sublocal, leitura {taina|douglas: {status, inicio, fim, nota}}, capa, capaUrl, sinopse, notas, citacoes, emprestimo {pessoa, data, prazo, obs, localAnterior} | null, conferido, etiqueta, criado, atualizado`.
- `estado/config`: `{settings: {clubes, locais, sublocais, meta, categorias}}`
- `estado/emprestimos`: `{lista: [histórico de devoluções]}`
- `estado/desejos`: `{lista: [{titulo, autor, para, isbn}]}`
- `estado/conferencia`: `{atual: {inicio, local, ok: {id: timestamp}} | null, hist: [...]}`

O app grava só os documentos que mudaram: `save()` compara cada documento com a última versão sincronizada.

Códigos: `TD-` + 4 dígitos, em sequência. Um código excluído nunca é reutilizado. O QR da etiqueta contém `https://tainafeu.github.io/biblioteca-td/#livro-TD-0001`.

## Regras do Firestore

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null
        && request.auth.token.email in ['taina.feu@gmail.com', 'douglasturbay@gmail.com'];
    }
  }
}
```

Para dar acesso a outra pessoa: adicionar o e-mail nas regras, em `ACCESS` (`index.html`) e criar o usuário em Authentication.

## Pedir mudanças

Descreva a mudança ao Claude com este repositório conectado. Depois de editar `index.html`, aumente `CACHE` em `sw.js` para os aparelhos pegarem a versão nova.
