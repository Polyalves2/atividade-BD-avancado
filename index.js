const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();
const chalk = require('chalk');
const readline = require('readline-sync');

class LibrarySystem {
    constructor() {
        this.client = null;
        this.db = null;
        this.uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
        this.dbName = process.env.DB_NAME || 'library_system';
    }

    async connect() {
        try {
            this.client = new MongoClient(this.uri);
            await this.client.connect();
            this.db = this.client.db(this.dbName);
            console.log(chalk.green('✓ Conectado ao MongoDB com sucesso!'));
            
            // Criar índices para melhor performance
            await this.createIndexes();
        } catch (error) {
            console.error(chalk.red('Erro ao conectar ao MongoDB:'), error);
            process.exit(1);
        }
    }

    async createIndexes() {
        const collections = {
            authors: [
                { key: { email: 1 }, unique: true },
                { key: { name: 1 } }
            ],
            books: [
                { key: { isbn: 1 }, unique: true },
                { key: { title: 'text', description: 'text' } },
                { key: { authorId: 1 } }
            ],
            members: [
                { key: { email: 1 }, unique: true },
                { key: { membershipNumber: 1 }, unique: true }
            ],
            loans: [
                { key: { bookId: 1, status: 1 } },
                { key: { memberId: 1, dueDate: 1 } },
                { key: { loanDate: -1 } }
            ],
            categories: [
                { key: { name: 1 }, unique: true },
                { key: { parentId: 1 } }
            ]
        };

        for (const [collectionName, indexes] of Object.entries(collections)) {
            const collection = this.db.collection(collectionName);
            for (const index of indexes) {
                await collection.createIndex(index.key, index);
            }
        }
        
        console.log(chalk.green('✓ Índices criados/verificados'));
    }

    async populateSampleData() {
        console.log(chalk.blue('\n📚 Populando dados de exemplo...'));

        // Limpar coleções existentes
        const collections = ['authors', 'books', 'members', 'loans', 'categories'];
        for (const collection of collections) {
            await this.db.collection(collection).deleteMany({});
        }

        // 1. Inserir Categorias
        const categories = await this.db.collection('categories').insertMany([
            { 
                name: 'Ficção Científica', 
                description: 'Livros de ficção científica e fantasia',
                subcategories: ['Hard Sci-Fi', 'Space Opera', 'Cyberpunk']
            },
            { 
                name: 'Romance', 
                description: 'Livros de romance e drama',
                subcategories: ['Romance Histórico', 'Romance Contemporâneo']
            },
            { 
                name: 'Tecnologia', 
                description: 'Livros técnicos de programação e TI',
                subcategories: ['Programação', 'Redes', 'Banco de Dados']
            }
        ]);

        console.log(chalk.green(`✓ ${categories.insertedCount} categorias inseridas`));

        // 2. Inserir Autores
        const authors = await this.db.collection('authors').insertMany([
            { 
                name: 'Isaac Asimov', 
                email: 'asimov@example.com',
                birthYear: 1920,
                nationality: 'Russo-Americano',
                books: []
            },
            { 
                name: 'J.K. Rowling', 
                email: 'jk.rowling@example.com',
                birthYear: 1965,
                nationality: 'Britânica',
                books: []
            },
            { 
                name: 'Robert C. Martin', 
                email: 'unclebob@example.com',
                birthYear: 1952,
                nationality: 'Americano',
                books: []
            }
        ]);

        console.log(chalk.green(`✓ ${authors.insertedCount} autores inseridos`));

        // 3. Inserir Livros
        const categoryIds = await this.db.collection('categories').find().toArray();
        
        const books = await this.db.collection('books').insertMany([
            {
                title: 'Fundação',
                isbn: '978-85-359-0277-8',
                authorId: authors.insertedIds[0],
                categoryIds: [categoryIds[0]._id],
                description: 'O primeiro livro da série Fundação',
                publishedYear: 1951,
                available: true,
                copies: 5,
                borrowedCopies: 0
            },
            {
                title: 'Harry Potter e a Pedra Filosofal',
                isbn: '978-85-325-2448-6',
                authorId: authors.insertedIds[1],
                categoryIds: [categoryIds[0]._id, categoryIds[1]._id],
                description: 'O primeiro livro da série Harry Potter',
                publishedYear: 1997,
                available: true,
                copies: 10,
                borrowedCopies: 0
            },
            {
                title: 'Código Limpo',
                isbn: '978-85-508-0460-9',
                authorId: authors.insertedIds[2],
                categoryIds: [categoryIds[2]._id],
                description: 'Habilidades práticas do Agile Software',
                publishedYear: 2008,
                available: true,
                copies: 3,
                borrowedCopies: 0
            }
        ]);

        console.log(chalk.green(`✓ ${books.insertedCount} livros inseridos`));

        // 4. Inserir Membros
        const members = await this.db.collection('members').insertMany([
            {
                name: 'João Silva',
                email: 'joao.silva@email.com',
                membershipNumber: 'MEM001',
                joinDate: new Date(),
                active: true,
                borrowedBooks: []
            },
            {
                name: 'Maria Santos',
                email: 'maria.santos@email.com',
                membershipNumber: 'MEM002',
                joinDate: new Date(),
                active: true,
                borrowedBooks: []
            },
            {
                name: 'Pedro Oliveira',
                email: 'pedro.oliveira@email.com',
                membershipNumber: 'MEM003',
                joinDate: new Date(),
                active: true,
                borrowedBooks: []
            }
        ]);

        console.log(chalk.green(`✓ ${members.insertedCount} membros inseridos`));

        return {
            authors: Object.values(authors.insertedIds),
            books: Object.values(books.insertedIds),
            members: Object.values(members.insertedIds),
            categories: categoryIds.map(c => c._id)
        };
    }

    async demonstrateComplexQueries() {
        console.log(chalk.yellow('\n🔍 Demonstrando consultas complexas e relacionamentos...\n'));

        // 1. Join via lookup - Livros com informações dos autores
        console.log(chalk.cyan('1. Livros com detalhes dos autores (lookup):'));
        const booksWithAuthors = await this.db.collection('books').aggregate([
            {
                $lookup: {
                    from: 'authors',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'authorInfo'
                }
            },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryIds',
                    foreignField: '_id',
                    as: 'categories'
                }
            },
            { $unwind: '$authorInfo' }
        ]).toArray();

        booksWithAuthors.forEach(book => {
            console.log(chalk.white(`   📖 "${book.title}" - Autor: ${book.authorInfo.name}`));
            console.log(`      Categorias: ${book.categories.map(c => c.name).join(', ')}`);
        });

        // 2. Simular empréstimos
        console.log(chalk.cyan('\n2. Simulando empréstimos de livros:'));
        
        const book = await this.db.collection('books').findOne({ title: 'Fundação' });
        const member = await this.db.collection('members').findOne({ name: 'João Silva' });

        if (book && member && book.available) {
            const loan = {
                bookId: book._id,
                memberId: member._id,
                loanDate: new Date(),
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 dias
                returnDate: null,
                status: 'active',
                fine: 0
            };

            const loanResult = await this.db.collection('loans').insertOne(loan);
            
            // Atualizar contagem de cópias emprestadas
            await this.db.collection('books').updateOne(
                { _id: book._id },
                { $inc: { borrowedCopies: 1 } }
            );

            // Adicionar ao histórico do membro
            await this.db.collection('members').updateOne(
                { _id: member._id },
                { $push: { borrowedBooks: book._id } }
            );

            console.log(chalk.green(`   ✓ Empréstimo realizado: "${book.title}" para ${member.name}`));
        }

        // 3. Consulta de empréstimos ativos com informações completas
        console.log(chalk.cyan('\n3. Empréstimos ativos com detalhes:'));
        const activeLoans = await this.db.collection('loans').aggregate([
            { $match: { status: 'active' } },
            {
                $lookup: {
                    from: 'books',
                    localField: 'bookId',
                    foreignField: '_id',
                    as: 'book'
                }
            },
            {
                $lookup: {
                    from: 'members',
                    localField: 'memberId',
                    foreignField: '_id',
                    as: 'member'
                }
            },
            { $unwind: '$book' },
            { $unwind: '$member' }
        ]).toArray();

        activeLoans.forEach(loan => {
            const daysLeft = Math.ceil((loan.dueDate - new Date()) / (1000 * 60 * 60 * 24));
            console.log(chalk.white(`   📚 Livro: ${loan.book.title} - Membro: ${loan.member.name}`));
            console.log(`      Devolução em ${daysLeft} dias`);
        });

        // 4. Estatísticas da biblioteca
        console.log(chalk.cyan('\n4. Estatísticas da Biblioteca:'));
        
        const totalBooks = await this.db.collection('books').countDocuments();
        const totalMembers = await this.db.collection('members').countDocuments();
        const totalAuthors = await this.db.collection('authors').countDocuments();
        const activeLoansCount = await this.db.collection('loans').countDocuments({ status: 'active' });

        console.log(chalk.white(`   📊 Total de Livros: ${totalBooks}`));
        console.log(chalk.white(`   👥 Membros Ativos: ${totalMembers}`));
        console.log(chalk.white(`   ✍️  Autores: ${totalAuthors}`));
        console.log(chalk.white(`   📌 Empréstimos Ativos: ${activeLoansCount}`));

        // 5. Livros por categoria
        console.log(chalk.cyan('\n5. Livros agrupados por categoria:'));
        const booksByCategory = await this.db.collection('books').aggregate([
            { $unwind: '$categoryIds' },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryIds',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: '$category' },
            {
                $group: {
                    _id: '$category.name',
                    count: { $sum: 1 },
                    books: { $push: '$title' }
                }
            },
            { $sort: { count: -1 } }
        ]).toArray();

        booksByCategory.forEach(cat => {
            console.log(chalk.white(`   📁 ${cat._id}: ${cat.count} livros`));
            console.log(`      Livros: ${cat.books.join(', ')}`);
        });
    }

    async runInteractiveMenu() {
        while (true) {
            console.log(chalk.yellow('\n' + '='.repeat(50)));
            console.log(chalk.yellow('📚 SISTEMA DE GERENCIAMENTO DE BIBLIOTECA'));
            console.log(chalk.yellow('='.repeat(50)));
            console.log('1. Listar todos os livros');
            console.log('2. Buscar livro por título');
            console.log('3. Listar autores');
            console.log('4. Listar membros ativos');
            console.log('5. Realizar empréstimo');
            console.log('6. Devolver livro');
            console.log('7. Ver relatórios');
            console.log('8. Inserir novo livro');
            console.log('9. Sair');
            
            const option = readline.question(chalk.cyan('\nEscolha uma opcao: '));

            switch (option) {
                case '1':
                    await this.listAllBooks();
                    break;
                case '2':
                    await this.searchBookByTitle();
                    break;
                case '3':
                    await this.listAuthors();
                    break;
                case '4':
                    await this.listActiveMembers();
                    break;
                case '5':
                    await this.makeLoan();
                    break;
                case '6':
                    await this.returnBook();
                    break;
                case '7':
                    await this.showReports();
                    break;
                case '8':
                    await this.insertNewBook();
                    break;
                case '9':
                    console.log(chalk.green('\n👋 Até logo!'));
                    await this.client.close();
                    return;
                default:
                    console.log(chalk.red('Opção inválida!'));
            }
        }
    }

    async listAllBooks() {
        const books = await this.db.collection('books').aggregate([
            {
                $lookup: {
                    from: 'authors',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'author'
                }
            },
            { $unwind: '$author' }
        ]).toArray();

        console.log(chalk.cyan('\n📚 LIVROS CADASTRADOS:'));
        books.forEach(book => {
            console.log(chalk.white(`\n📖 Título: ${book.title}`));
            console.log(`   Autor: ${book.author.name}`);
            console.log(`   ISBN: ${book.isbn}`);
            console.log(`   Disponível: ${book.available ? 'Sim' : 'Não'}`);
            console.log(`   Cópias: ${book.borrowedCopies}/${book.copies}`);
        });
    }

    async searchBookByTitle() {
        const title = readline.question(chalk.cyan('Digite o titulo do livro: '));
        
        const books = await this.db.collection('books').aggregate([
            { $match: { title: { $regex: title, $options: 'i' } } },
            {
                $lookup: {
                    from: 'authors',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'author'
                }
            },
            { $unwind: '$author' }
        ]).toArray();

        if (books.length === 0) {
            console.log(chalk.red('Nenhum livro encontrado!'));
        } else {
            console.log(chalk.cyan(`\n🔍 Resultados da busca: ${books.length} encontrados`));
            books.forEach(book => {
                console.log(chalk.white(`\n📖 ${book.title}`));
                console.log(`   Autor: ${book.author.name}`);
                console.log(`   Disponível: ${book.borrowedCopies < book.copies ? 'Sim' : 'Não'}`);
            });
        }
    }

    async listAuthors() {
        const authors = await this.db.collection('authors').find().toArray();
        
        console.log(chalk.cyan('\n✍️  AUTORES CADASTRADOS:'));
        for (const author of authors) {
            const bookCount = await this.db.collection('books').countDocuments({ authorId: author._id });
            console.log(chalk.white(`\n👤 Nome: ${author.name}`));
            console.log(`   Nacionalidade: ${author.nationality}`);
            console.log(`   Livros publicados: ${bookCount}`);
        }
    }

    async listActiveMembers() {
        const members = await this.db.collection('members').find({ active: true }).toArray();
        
        console.log(chalk.cyan('\n👥 MEMBROS ATIVOS:'));
        members.forEach(member => {
            console.log(chalk.white(`\n🧑 ${member.name}`));
            console.log(`   Email: ${member.email}`);
            console.log(`   Nº Matrícula: ${member.membershipNumber}`);
            console.log(`   Livros emprestados: ${member.borrowedBooks?.length || 0}`);
        });
    }

    async makeLoan() {
        console.log(chalk.cyan('\n📌 REALIZAR EMPRÉSTIMO'));
        
        const members = await this.db.collection('members').find({ active: true }).toArray();
        console.log('\nMembros disponíveis:');
        members.forEach((member, index) => {
            console.log(`${index + 1}. ${member.name}`);
        });
        
        const memberChoice = readline.questionInt('Escolha o membro: ') - 1;
        const member = members[memberChoice];

        const books = await this.db.collection('books').find({ 
            available: true,
            $expr: { $lt: ['$borrowedCopies', '$copies'] }
        }).toArray();
        
        console.log('\nLivros disponíveis:');
        books.forEach((book, index) => {
            console.log(`${index + 1}. ${book.title}`);
        });
        
        const bookChoice = readline.questionInt('Escolha o livro: ') - 1;
        const book = books[bookChoice];

        if (member && book) {
            const loan = {
                bookId: book._id,
                memberId: member._id,
                loanDate: new Date(),
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                returnDate: null,
                status: 'active',
                fine: 0
            };

            await this.db.collection('loans').insertOne(loan);
            await this.db.collection('books').updateOne(
                { _id: book._id },
                { $inc: { borrowedCopies: 1 } }
            );
            await this.db.collection('members').updateOne(
                { _id: member._id },
                { $push: { borrowedBooks: book._id } }
            );

            console.log(chalk.green('✓ Empréstimo realizado com sucesso!'));
        }
    }

    async returnBook() {
        console.log(chalk.cyan('\n📦 DEVOLUÇÃO DE LIVRO'));
        
        const activeLoans = await this.db.collection('loans').aggregate([
            { $match: { status: 'active' } },
            {
                $lookup: {
                    from: 'books',
                    localField: 'bookId',
                    foreignField: '_id',
                    as: 'book'
                }
            },
            {
                $lookup: {
                    from: 'members',
                    localField: 'memberId',
                    foreignField: '_id',
                    as: 'member'
                }
            },
            { $unwind: '$book' },
            { $unwind: '$member' }
        ]).toArray();

        if (activeLoans.length === 0) {
            console.log(chalk.yellow('Nenhum empréstimo ativo no momento.'));
            return;
        }

        console.log('Empréstimos ativos:');
        activeLoans.forEach((loan, index) => {
            console.log(`${index + 1}. Livro: ${loan.book.title} - Membro: ${loan.member.name}`);
        });

        const choice = readline.questionInt('Escolha o emprestimo para devolver: ') - 1;
        const selectedLoan = activeLoans[choice];

        if (selectedLoan) {
            const returnDate = new Date();
            const dueDate = selectedLoan.dueDate;
            let fine = 0;

            // Calcular multa se atrasado
            if (returnDate > dueDate) {
                const daysLate = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
                fine = daysLate * 1.00; // R$ 1,00 por dia de atraso
                console.log(chalk.yellow(`⚠️  Livro atrasado! Multa: R$ ${fine.toFixed(2)}`));
            }

            await this.db.collection('loans').updateOne(
                { _id: selectedLoan._id },
                { 
                    $set: { 
                        status: 'returned',
                        returnDate: returnDate,
                        fine: fine
                    } 
                }
            );

            await this.db.collection('books').updateOne(
                { _id: selectedLoan.bookId },
                { $inc: { borrowedCopies: -1 } }
            );

            await this.db.collection('members').updateOne(
                { _id: selectedLoan.memberId },
                { $pull: { borrowedBooks: selectedLoan.bookId } }
            );

            console.log(chalk.green('✓ Livro devolvido com sucesso!'));
        }
    }

    async showReports() {
        console.log(chalk.cyan('\n📊 RELATÓRIOS'));

        // Livros mais emprestados
        const mostBorrowed = await this.db.collection('loans').aggregate([
            { $group: { _id: '$bookId', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'books',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'book'
                }
            },
            { $unwind: '$book' }
        ]).toArray();

        console.log(chalk.white('\n📈 Top 5 Livros Mais Emprestados:'));
        mostBorrowed.forEach((item, index) => {
            console.log(`   ${index + 1}. ${item.book.title} - ${item.count} empréstimos`);
        });

        // Membros com mais empréstimos
        const topMembers = await this.db.collection('loans').aggregate([
            { $group: { _id: '$memberId', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'members',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'member'
                }
            },
            { $unwind: '$member' }
        ]).toArray();

        console.log(chalk.white('\n👥 Top 5 Membros Mais Ativos:'));
        topMembers.forEach((item, index) => {
            console.log(`   ${index + 1}. ${item.member.name} - ${item.count} empréstimos`);
        });

        // Estatísticas de atrasos
        const lateLoans = await this.db.collection('loans').aggregate([
            { $match: { status: 'returned', fine: { $gt: 0 } } },
            { $group: { 
                _id: null, 
                totalFines: { $sum: '$fine' },
                count: { $sum: 1 }
            }}
        ]).toArray();

        if (lateLoans.length > 0) {
            console.log(chalk.white(`\n💰 Total em multas: R$ ${lateLoans[0].totalFines.toFixed(2)}`));
            console.log(chalk.white(`   Empréstimos com atraso: ${lateLoans[0].count}`));
        }
    }

    async insertNewBook() {
        console.log(chalk.cyan('\n➕ INSERIR NOVO LIVRO'));

        const title = readline.question('Titulo: ');
        const isbn = readline.question('ISBN: ');
        const description = readline.question('Descricao: ');
        const publishedYear = readline.questionInt('Ano de publicacao: ');
        const copies = readline.questionInt('Numero de copias: ');

        // Selecionar autor
        const authors = await this.db.collection('authors').find().toArray();
        console.log('\nAutores disponíveis:');
        authors.forEach((author, index) => {
            console.log(`${index + 1}. ${author.name}`);
        });
        const authorChoice = readline.questionInt('Escolha o autor: ') - 1;
        const authorId = authors[authorChoice]._id;

        // Selecionar categorias
        const categories = await this.db.collection('categories').find().toArray();
        console.log('\nCategorias disponíveis:');
        categories.forEach((category, index) => {
            console.log(`${index + 1}. ${category.name}`);
        });
        console.log('(Digite os números separados por vírgula)');
        const categoryChoices = readline.question('Escolha as categorias: ').split(',').map(n => parseInt(n) - 1);
        const categoryIds = categoryChoices.map(choice => categories[choice]._id);

        const newBook = {
            title,
            isbn,
            authorId,
            categoryIds,
            description,
            publishedYear,
            available: true,
            copies,
            borrowedCopies: 0
        };

        const result = await this.db.collection('books').insertOne(newBook);
        console.log(chalk.green(`✓ Livro inserido com ID: ${result.insertedId}`));
    }
}

// Função principal
async function main() {
    console.log(chalk.yellow('🚀 Iniciando Sistema de Biblioteca MongoDB...'));
    
    const library = new LibrarySystem();
    await library.connect();

    console.log(chalk.blue('\n🔄 Inicializando dados de exemplo...'));
    await library.populateSampleData();
    
    await library.demonstrateComplexQueries();
    
    console.log(chalk.green('\n✅ Sistema inicializado com sucesso!'));
    await library.runInteractiveMenu();
}

// Executar se for o módulo principal
if (require.main === module) {
    main().catch(console.error);
}

module.exports = LibrarySystem;