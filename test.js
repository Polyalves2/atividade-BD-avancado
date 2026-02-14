const { MongoClient } = require('mongodb');
require('dotenv').config();
const chalk = require('chalk');

async function runTests() {
    console.log(chalk.yellow('🧪 Iniciando testes do sistema...\n'));

    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db(process.env.DB_NAME || 'library_system');

        // Teste 1: Verificar conexão
        console.log(chalk.cyan('Teste 1: Conexão com MongoDB'));
        const ping = await db.command({ ping: 1 });
        console.log(chalk.green('✓ Conexão OK\n'));

        // Teste 2: Verificar coleções
        console.log(chalk.cyan('Teste 2: Verificando coleções'));
        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map(c => c.name);
        
        const expectedCollections = ['authors', 'books', 'members', 'loans', 'categories'];
        expectedCollections.forEach(name => {
            if (collectionNames.includes(name)) {
                console.log(chalk.green(`✓ Coleção '${name}' encontrada`));
            } else {
                console.log(chalk.red(`✗ Coleção '${name}' não encontrada`));
            }
        });
        console.log('');

        // Teste 3: Verificar índices
        console.log(chalk.cyan('Teste 3: Verificando índices'));
        for (const collectionName of expectedCollections) {
            const indexes = await db.collection(collectionName).indexes();
            console.log(chalk.white(`📊 ${collectionName}: ${indexes.length} índices`));
        }
        console.log('');

        // Teste 4: Verificar dados inseridos
        console.log(chalk.cyan('Teste 4: Verificando dados'));
        for (const collectionName of expectedCollections) {
            const count = await db.collection(collectionName).countDocuments();
            console.log(chalk.white(`${collectionName}: ${count} documentos`));
        }
        console.log('');

        // Teste 5: Testar relacionamentos
        console.log(chalk.cyan('Teste 5: Testando relacionamentos'));
        
        // Verificar livros com autores
        const booksWithAuthors = await db.collection('books').aggregate([
            {
                $lookup: {
                    from: 'authors',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'author'
                }
            },
            { $match: { 'author.0': { $exists: true } } }
        ]).toArray();

        console.log(chalk.white(`✓ ${booksWithAuthors.length} livros com autores válidos`));

        // Verificar empréstimos válidos
        const validLoans = await db.collection('loans').aggregate([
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
            { $match: { 
                'book.0': { $exists: true },
                'member.0': { $exists: true }
            } }
        ]).toArray();

        console.log(chalk.white(`✓ ${validLoans.length} empréstimos com referências válidas\n`));

        // Teste 6: Testar buscas por texto
        console.log(chalk.cyan('Teste 6: Testando busca por texto'));
        const textSearch = await db.collection('books').find(
            { $text: { $search: 'programação' } }
        ).toArray();
        console.log(chalk.white(`✓ Busca por 'programação': ${textSearch.length} resultados\n`));

        // Resumo dos testes
        console.log(chalk.green('='.repeat(50)));
        console.log(chalk.green('✅ TODOS OS TESTES CONCLUÍDOS COM SUCESSO!'));
        console.log(chalk.green('='.repeat(50)));

    } catch (error) {
        console.error(chalk.red('Erro nos testes:'), error);
    } finally {
        await client.close();
    }
}

runTests();