import { Request, Response } from 'express';
import { Webhook } from 'svix';
import dotenv from 'dotenv';
import { db } from '../prismalib/prisma';

dotenv.config();
const SIGNING_SECRET = process.env.SIGNING_SECRET;

if (!SIGNING_SECRET) {
  console.error('Error: SIGNING_SECRET is missing from .env file!');
  process.exit(1);
}

const webhookHandler = async (req: Request, res: Response): Promise<Response> => {
  console.log("kajsiadiasdhshdiuhi")
  try {
    const svix_id = req.header('svix-id');
    const svix_timestamp = req.header('svix-timestamp');
    const svix_signature = req.header('svix-signature');

    // Validate Svix headers
    if (!svix_id || !svix_timestamp || !svix_signature) {
      return res.status(400).json({ error: 'Missing Svix headers' });
    }

    const wh = new Webhook(SIGNING_SECRET);
    const payload = JSON.stringify(req.body);

    // Verify webhook payload
    const evt = wh.verify(payload, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as { type: string; data: any };

    console.log(`Received webhook: ${evt.type}`);

    // Handle user.created event
    if (evt.type === 'user.created') {
      const { id, email_addresses, image_url, first_name, last_name } = evt.data;
      const email = email_addresses?.[0]?.email_address || '';

      // Check if user already exists
      const existingUser = await db.user.findUnique({
        where: { clerkId: id },
      });

      if (!existingUser) {
        // Create user in Prisma
        await db.user.create({
          data: {
            clerkId: id,
            email,
            name: `${first_name ?? ''} ${last_name ?? ''}`.trim(),
            image: image_url || null,
            emailVerified: false,
          },
        });

        console.log(`User ${email} created successfully in Prisma!`);
      } else {
        console.log(`ℹUser ${email} already exists in Prisma.`);
      }
    }

    return res.status(200).json({ message: 'Webhook received' });
  } catch (error) {
    console.error('Webhook processing failed:', error);
    return res.status(400).json({ error: 'Invalid webhook' });
  }
};

export default webhookHandler;