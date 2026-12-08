import type { APIRoute } from 'astro';

const signup = { schema: { $ref: '#/components/schemas/Signup' } };
const error = (description: string) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
});

export const GET: APIRoute = ({ site }) =>
  Response.json({
    openapi: '3.1.0',
    info: {
      title: 'Kira Kira waitlist',
      version: '1.0.0',
      description: 'Join the Kira Kira Android closed test on Google Play.',
    },
    servers: [{ url: new URL(site!).origin }],
    security: [],
    paths: {
      '/api/waitlist': {
        post: {
          operationId: 'joinWaitlist',
          summary: 'Join the Android closed test',
          description:
            'Saves the email and emails the three steps to get the test: join the testers Google Group, opt in on Google Play, install. Use the email of the Google account signed in to Google Play.',
          requestBody: { required: true, content: { 'application/json': signup, 'application/x-www-form-urlencoded': signup } },
          responses: {
            200: {
              description: 'Signed up.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['ok'],
                    properties: {
                      ok: { const: true },
                      emailed: {
                        type: 'boolean',
                        description: `false when the steps were saved but not emailed; they are also shown at ${new URL('/#join', site)}`,
                      },
                    },
                  },
                },
              },
            },
            400: error('The email is missing or not valid.'),
            502: error('The email provider failed. Try again in a minute.'),
            503: error("Signups aren't open yet."),
          },
        },
      },
    },
    components: {
      schemas: {
        Signup: {
          type: 'object',
          required: ['email'],
          properties: { email: { type: 'string', format: 'email', maxLength: 254 } },
        },
        Error: {
          type: 'object',
          required: ['error'],
          properties: { error: { type: 'string', description: 'A message to show the person signing up.' } },
        },
      },
    },
  });
