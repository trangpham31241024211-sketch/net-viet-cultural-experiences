
const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Nét Việt API',
      version: '1.0.0',
      description: 'Tài liệu API cho website trải nghiệm văn hóa bản địa Việt Nam'
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
apis: [
  path.resolve(__dirname, '../routes/*.js').replace(/\\/g, '/')
]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
