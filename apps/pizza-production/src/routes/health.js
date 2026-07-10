export async function healthRoutes(fastify, options) {
  fastify.get('/health', async (request, reply) => {
    return reply.status(200).send('OK');
  });
}
