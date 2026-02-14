# Sistema de Gerenciamento de Biblioteca com MongoDB

## 🎯 Sobre o Projeto

Este é um sistema completo de gerenciamento de biblioteca desenvolvido em Node.js com MongoDB, demonstrando conceitos avançados de banco de dados NoSQL, incluindo:

- **Múltiplas coleções** com relacionamentos
- **Consultas complexas** utilizando aggregation pipeline
- **Operações CRUD** completas
- **Validação de dados** com schema do MongoDB
- **Índices** para otimização de buscas
- **Transações** e operações atômicas
  
## 🏗️ Estrutura do Banco de Dados

O sistema utiliza 5 coleções principais que se relacionam entre si:

Javascript

📁 library_system

 ├── 📄 authors        // Autores dos livros
 
 ├── 📄 books          // Livros (referencia authors e categories)
 
 ├── 📄 categories     // Categorias dos livros
 
 ├── 📄 members        // Membros da biblioteca
 
 └── 📄 loans          // Empréstimos (referencia books e members)
 
## 🔗 Relacionamentos

books → authors: Um livro pertence a um autor (1:N)

books → categories: Um livro pode ter múltiplas categorias (N:N)

loans → books: Um empréstimo refere-se a um livro (1:1)

loans → members: Um empréstimo refere-se a um membro (1:1)

members → loans: Um membro pode ter múltiplos empréstimos (1:N)

## ✨ Funcionalidades

📖 Gerenciamento de Livros

Cadastro completo de livros com ISBN, título, descrição, ano

Busca por título com texto completo (text search)

Listagem com filtros por autor e categoria

Controle de cópias disponíveis

## 👥 Gerenciamento de Membros

Cadastro de membros com número de matrícula único

Histórico de empréstimos por membro

Controle de membros ativos/inativos

## 📊 Sistema de Empréstimos

Realizar empréstimo com data de devolução

Devolução com cálculo automático de multas por atraso

Consulta de empréstimos ativos

Histórico completo de empréstimos

## 📈 Relatórios e Estatísticas

Top 5 livros mais emprestados

Membros mais ativos

Livros por categoria

Total de multas arrecadadas

Estatísticas gerais da biblioteca

## 🛠️ Tecnologias Utilizadas

Node.js - Ambiente de execução JavaScript

MongoDB - Banco de dados NoSQL

Mongoose - ODM para modelagem de dados (opcional)

Chalk - Estilização do terminal

Readline-sync - Interface interativa no terminal

Docker - Containerização do ambiente (opcional)

## 📋 Pré-requisitos

Node.js 18.x ou superior

MongoDB 6.x (local ou Atlas)

NPM ou Yarn

(Opcional) Docker e Docker Compose

## 🚀 Instalação e Execução

1. Clone o repositório

git clone https://github.com/Polyalves2/atividade-BD-avancado.git

2. Instale as dependências

npm install

3. Execute o sistema

npm start

## 🧪 Testes

Execute a suite de testes para verificar todas as funcionalidades:

npm test

### Os testes verificam:

Conexão com o banco de dados

Criação de índices

Validação de relacionamentos

Consultas complexas

Operações CRUD
