<div align="center">

<img src="assets/brand/banner-pt.webp" alt="Nébula Drive — armazenamento ilimitado sobre o Telegram" width="100%">

### **Sua nuvem, seu cinema, sua biblioteca e seu escritório — tudo em um só lugar, no seu servidor**

[![Edição](https://img.shields.io/badge/Edi%C3%A7%C3%A3o-Completa-10B981?style=for-the-badge)](#-planos-e-contato)
[![Docker](https://img.shields.io/badge/Docker-Compose-0E131B?style=for-the-badge&logo=docker&logoColor=34D399)](#-instala%C3%A7%C3%A3o-em-5-etapas)
[![WebDAV](https://img.shields.io/badge/WebDAV-nativo-0E131B?style=for-the-badge&logoColor=34D399)](#-use-como-um-disco-no-computador)
[![Jellyfin](https://img.shields.io/badge/Apps-Jellyfin%20%7C%20Kodi-0E131B?style=for-the-badge&logo=jellyfin&logoColor=34D399)](#-cinema-em-casa)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-vital%C3%ADcia%20por%20dom%C3%ADnio-0E131B?style=for-the-badge)](#-planos-e-contato)

🇧🇷 **Português** · [🇺🇸 English](README-en.md)

[![🕹️ ABRIR SIMULADOR INTERATIVO AO VIVO](https://img.shields.io/badge/🕹️_ABRIR_SIMULADOR_INTERATIVO_AO_VIVO-Clique_para_testar-10B981?style=for-the-badge)](https://samucamg.github.io/NebulaDrive/#simulador)

[**🛒 Ver planos**](https://tutoria.br5.com.br/produtos/nebula-drive) · [**🆓 Experimente o NebulaFTP grátis**](https://github.com/samucamg/NebulaFTP) · [**🎬 Vídeo**](https://youtu.be/2jr48gSxMwg)

</div>

---

> **O que é?** O Nébula Drive transforma canais privados do Telegram em um **Google Drive particular com espaço ilimitado** —
> e em cima disso entrega streaming de filmes e séries, leitor de livros com voz, player de músicas, Office online
> e acesso como **unidade de rede (WebDAV)**. Tudo roda no **seu** servidor, com a **sua** conta do Telegram.
>
> Este repositório é a **vitrine** do produto: imagens, simulações e documentação. O sistema é comercial e é entregue
> com licença vitalícia por domínio. A edição gratuita e de código aberto é o [**NebulaFTP**](https://github.com/samucamg/NebulaFTP).
>
> 🕹️ **[Teste o simulador interativo ao vivo no navegador →](https://samucamg.github.io/NebulaDrive/#simulador)**

---

## 🧭 Como funciona

<p align="center">
  <img src="assets/sims/flow.svg" alt="Simulação: navegador, Windows Explorer e apps Jellyfin falam com o Nébula Drive, que guarda os arquivos em canais do Telegram" width="100%">
</p>

| Você usa... | O Nébula Drive faz | O arquivo fica em... |
|---|---|---|
| 🌐 Navegador (web e app instalável) | divide, envia e indexa | 📨 canais **privados** do Telegram |
| 💽 Windows Explorer, Finder, rclone (WebDAV) | monta como unidade de rede | 🗂️ índice no **seu** banco de dados |
| 📺 Apps Jellyfin e Kodi na TV | serve as bibliotecas com capas | 🔒 nada sai do seu servidor |

---

## 🚀 Instalação em 5 etapas

<p align="center">
  <img src="assets/sims/install.svg" alt="Simulação animada da instalação do Nébula Drive com Docker Compose" width="100%">
</p>

1. **Preparar o servidor** — Ubuntu 22.04+ ou Debian 12, 2 GB de RAM, Docker e domínio apontado.
2. **Configurar** — bots e canais do Telegram vão no `.env`, que fica só no seu servidor.
3. **Subir a stack** — `docker compose up -d`.
4. **Licença e HTTPS** — a licença `.key` é validada **offline** no seu domínio; HTTPS automático.
5. **Montar a unidade** — `rclone mount nebula: T:` e pronto: o Drive aparece no Explorer.

> 💡 Prefere não mexer em servidor? A **instalação completa é feita pela equipe** — veja os [planos](https://tutoria.br5.com.br/produtos/nebula-drive).

---

## ☁️ Sua nuvem pessoal

<p align="center">
  <img src="assets/sims/drive-ui.svg" alt="Simulação animada da interface web: envio de um arquivo com barra de progresso e confirmação de envio ao Telegram" width="100%">
</p>

- 📤 **Envie arquivos e pastas inteiras** arrastando para a tela — a estrutura de subpastas é recriada.
- 📊 **Painel de envios** com o progresso de cada arquivo; se a internet cair, ele retoma sozinho.
- 🔁 **Arquivo repetido?** Substituir, manter os dois ou pular — e aplicar a todos.
- 🕰️ **Histórico de versões**, ⭐ **com estrela**, 🕑 **recentes** e 🗑️ **lixeira**.
- 🖱️ Lista ou grade, botão direito, arrastar para mover, atalhos de teclado e busca rápida.

<p align="center">
  <img src="assets/screenshots/meu-drive.webp" alt="Tela real: Meu Drive" width="100%">
</p>

---

## 💽 Use como um disco no computador

<p align="center">
  <img src="assets/sims/mount.svg" alt="Simulação animada: rclone mount cria a unidade T: com as pastas Filmes, Séries, Livros, Músicas e Fotos" width="100%">
</p>

- **WebDAV nativo** — conecte no Windows, Mac ou Linux sem ocupar o seu HD.
- **rclone** — `rclone mount nebula: T:` no Windows ou `rclone mount nebula: ~/NebulaDrive` no Linux.
- Os mesmos arquivos aparecem no navegador, no disco e nos apps da TV.

---

## 🎬 Cinema em casa

<p align="center">
  <img src="assets/brand/midia.webp" alt="Filmes, séries, livros, músicas e fotos conectados ao Nébula Drive" width="100%">
</p>

- 🖼️ **Catálogo automático** — pôster, fundo, sinopse em português, ano, gêneros e nota.
- 📺 **Séries por temporada e episódio**, com o que você já assistiu marcado.
- ⏯️ **Continuar assistindo** do segundo exato em qualquer aparelho; sugere o próximo episódio.
- 📱 **Mini novelas** em vitrine própria, 🎵 **músicas** por Artista → Álbum → Faixa, 🎓 **vídeo aulas** com progresso.
- 📺 **Smart TV, TV Box, celular e Kodi** pelos apps do **Jellyfin**.

<table>
<tr>
<td><img src="assets/screenshots/filmes.webp" alt="Tela real: biblioteca de filmes"></td>
<td><img src="assets/screenshots/serie.webp" alt="Tela real: série com temporadas"></td>
</tr>
<tr>
<td align="center">🎬 Bibliotecas com capas</td>
<td align="center">📺 Séries por temporada</td>
</tr>
</table>

---

## 📚 Livros que leem para você

- 📖 **EPUB, MOBI, Kindle, PDF, FB2, TXT** e quadrinhos **CBZ/CBR** direto no navegador.
- 🎧 **Audiolivro com um clique** — vozes naturais em português; a frase lida fica destacada e a página vira sozinha.
- ⏩ Velocidade de 0,75× a 2×, 🌙 tema claro/escuro/sépia, 🖍️ grifos, anotações, marcadores e **continuar lendo**.

<p align="center">
  <img src="assets/screenshots/leitor.webp" alt="Tela real: leitor de livros com voz" width="100%">
</p>

---

## 📝 Office, compartilhamento e importação

<p align="center">
  <img src="assets/brand/drive-office.webp" alt="Documentos, planilhas e apresentações editados online e compartilhados por link" width="100%">
</p>

- 📝 **Office online** — crie e edite Word, Excel e PowerPoint no navegador, salvando sozinho.
- 🔗 **Compartilhe como no Google Drive** — pessoas ou grupos, 4 níveis de permissão, **acesso com prazo** e **links públicos com senha e validade**.
- 📥 **Importe do Google Drive** — o servidor copia sozinho, inclusive pastas rclone crypt.
- ✨ **Assistente de IA** — encontre arquivos conversando, resuma documentos e organize pastas (nada muda sem você confirmar).

<table>
<tr>
<td><img src="assets/screenshots/office.webp" alt="Tela real: Office online"></td>
<td><img src="assets/screenshots/compartilhar.webp" alt="Tela real: compartilhar"></td>
</tr>
<tr>
<td align="center">📝 Office no navegador</td>
<td align="center">🔗 Compartilhe com quem quiser</td>
</tr>
<tr>
<td><img src="assets/screenshots/importacoes.webp" alt="Tela real: importar do Google Drive"></td>
<td><img src="assets/screenshots/assistente-ia.webp" alt="Tela real: assistente de IA"></td>
</tr>
<tr>
<td align="center">📥 Importe do Google Drive</td>
<td align="center">✨ Assistente de IA</td>
</tr>
</table>

---

## 🛠️ Painel do administrador

- 📊 Usuários online, espaço usado e quem está assistindo agora.
- 👤 Convites, papéis (Administrador, Usuário, Convidado), **cotas**, telas simultâneas e data de expiração.
- 👥 Grupos, 🎞️ bibliotecas, 📜 **auditoria** completa e 🛡️ **cópias de segurança automáticas** dos canais.
- ⚡ **Vários robôs** do Telegram em paralelo para mais velocidade de envio.

<p align="center">
  <img src="assets/screenshots/admin.webp" alt="Tela real: administração" width="100%">
</p>

---

## ⚖️ NebulaFTP (grátis) × Nébula Drive

| | 🆓 [NebulaFTP](https://github.com/samucamg/NebulaFTP) | 💎 Nébula Drive |
|---|:---:|:---:|
| Espaço ilimitado no Telegram | ✅ | ✅ |
| Acesso como disco no computador | ✅ SFTP | ✅ WebDAV + rclone |
| Vários usuários | ✅ | ✅ + grupos, cotas e prazo |
| Vídeo e música no navegador | ✅ básico | ✅ estilo streaming |
| Velocidade de envio | 1 robô | ⚡ vários robôs |
| Compartilhamento estilo Google Drive | ❌ | ✅ |
| Bibliotecas com capas e temporadas | ❌ | ✅ |
| Leitor de livros com voz | ❌ | ✅ |
| Office online | ❌ | ✅ |
| Importar do Google Drive | ❌ | ✅ |
| Histórico de versões e lixeira | ❌ | ✅ |
| Assistente de IA | ❌ | ✅ |
| Smart TV (Jellyfin, Kodi) | ❌ | ✅ |
| Cópia de segurança automática | ❌ | ✅ |
| Código-fonte | MIT | comercial |
| Suporte | Comunidade | Prioritário |

---

## 💎 Planos e contato

<div align="center">

**Instalação completa pela equipe · licença vitalícia por domínio · suporte**

[![Ver planos](https://img.shields.io/badge/%F0%9F%9B%92%20Ver%20planos-tutoria.br5.com.br-10B981?style=for-the-badge)](https://tutoria.br5.com.br/produtos/nebula-drive)

📩 Assuntos comerciais: **samuel@inglescurso.com.br**

</div>

---

<div align="center">

<sub>Nébula Drive é um produto comercial. Este repositório contém apenas material de divulgação (textos, imagens e simulações) —
nenhum código-fonte do sistema. As simulações são ilustrativas. Telegram é marca de seus respectivos donos; o Nébula Drive não é afiliado ao Telegram.</sub>

**Feito com 💚 por [Samuel de Sousa Santos](https://github.com/samucamg)**

</div>
