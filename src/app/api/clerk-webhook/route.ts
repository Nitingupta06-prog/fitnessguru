import { NextRequest } from 'next/server';
import { WebhookEvent } from "@clerk/nextjs/server";
import { Webhook } from "svix";
import connectToDatabase from '@/lib/mongodb';
import { User } from '@/models';

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("Missing CLERK_WEBHOOK_SECRET environment variable");
  }

  const svix_id = request.headers.get("svix-id");
  const svix_signature = request.headers.get("svix-signature");
  const svix_timestamp = request.headers.get("svix-timestamp");

  if (!svix_id || !svix_signature || !svix_timestamp) {
    return new Response("No svix headers found", {
      status: 400,
    });
  }

  const payload = await request.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(webhookSecret);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error occurred", { status: 400 });
  }

  const eventType = evt.type;

  // Connect to MongoDB
  await connectToDatabase();

  if (eventType === "user.created") {
    const { id, first_name, last_name, image_url, email_addresses } = evt.data;

    const email = email_addresses[0].email_address;
    const name = `${first_name || ""} ${last_name || ""}`.trim();

    try {
      // Check if user already exists
      const existingUser = await User.findOne({ clerkId: id });
      
      if (!existingUser) {
        await User.create({
          email,
          name,
          image: image_url,
          clerkId: id,
        });
      }
    } catch (error) {
      console.log("Error creating user:", error);
      return new Response("Error creating user", { status: 500 });
    }
  }

  if (eventType === "user.updated") {
    const { id, email_addresses, first_name, last_name, image_url } = evt.data;

    const email = email_addresses[0].email_address;
    const name = `${first_name || ""} ${last_name || ""}`.trim();

    try {
      await User.findOneAndUpdate(
        { clerkId: id },
        {
          email,
          name,
          image: image_url,
        },
        { new: true }
      );
    } catch (error) {
      console.log("Error updating user:", error);
      return new Response("Error updating user", { status: 500 });
    }
  }

  return new Response("Webhooks processed successfully", { status: 200 });
}