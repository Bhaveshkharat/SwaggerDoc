const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cors = require('cors');
const AuthRouter = require('./Routes/AuthRouter');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');


require('dotenv').config();
require('./models/db');
const PORT = process.env.PORT || 3000;



app.use(bodyParser.json());
app.use(cors());

const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Auth API',
            version: '1.0.0',
            description: 'Auth endpoints with password reset and user listing'
        },
        servers: [
            { url: `http://localhost:${PORT}` }
        ],
        components: {
            schemas: {
                UserSignup: {
                    type: 'object',
                    required: ['name', 'email', 'password'],
                    properties: {
                        name: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        password: { type: 'string', example: 'secret123' }
                    }
                },
                UserLogin: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        password: { type: 'string', example: 'secret123' }
                    }
                },
                ForgetPassword: {
                    type: 'object',
                    required: ['email'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'john@example.com' }
                    }
                },
            }
        },
        paths: {
            '/auth/signup': {
                post: {
                    summary: 'Create a new user',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/UserSignup' }
                            }
                        }
                    },
                    responses: {
                        201: { description: 'Signup successfully' },
                        409: { description: 'User already exists' }
                    }
                }
            },
            '/auth/login': {
                post: {
                    summary: 'Login user',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/UserLogin' }
                            }
                        }
                    },
                    responses: {
                        200: { description: 'Login success' },
                        403: { description: 'Auth failed' }
                    }
                }
            },
            '/auth/forget-password': {
                post: {
                    summary: 'Send reset password email',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ForgetPassword' }
                            }
                        }
                    },
                    responses: {
                        200: { description: 'Email sent or email not registered' },
                        400: { description: 'Validation error' }
                    }
                }
            },
            '/auth/users': {
                get: {
                    summary: 'Get all users',
                    responses: {
                        200: { description: 'List of users' }
                    }
                }
            },
            '/auth/users/{id}': {
                get: {
                    summary: 'Get user by id',
                    parameters: [
                        {
                            name: 'id',
                            in: 'path',
                            required: true,
                            schema: { type: 'string' }
                        }
                    ],
                    responses: {
                        200: { description: 'User data' },
                        404: { description: 'User not found' }
                    }
                }
            }
        }
    },
    apis: []
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/auth', AuthRouter);

app.use((req, res, next) => {
  req.on('data', chunk => console.log('Raw chunk:', chunk.toString()));
  next();
});


app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`)
})