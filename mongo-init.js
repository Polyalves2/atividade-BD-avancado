db = db.getSiblingDB('library_system');

// Criar coleções com validação de schema
db.createCollection('authors', {
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['name', 'email'],
            properties: {
                name: {
                    bsonType: 'string',
                    description: 'Nome do autor é obrigatório'
                },
                email: {
                    bsonType: 'string',
                    pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
                    description: 'Email válido é obrigatório'
                }
            }
        }
    }
});

db.createCollection('books', {
    validator: {
        $jsonSchema: {
            bsonType: 'object',
            required: ['title', 'isbn', 'authorId'],
            properties: {
                title: {
                    bsonType: 'string',
                    description: 'Título é obrigatório'
                },
                isbn: {
                    bsonType: 'string',
                    description: 'ISBN é obrigatório'
                },
                copies: {
                    bsonType: 'int',
                    minimum: 0
                }
            }
        }
    }
});

console.log('MongoDB inicializado com schema validation!');