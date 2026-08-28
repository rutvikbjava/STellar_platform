import { z } from "zod";

// Slug validation - lowercase alphanumeric with hyphens
const slugRegex = /^[a-z0-9-]+$/;

// URL validation helper
const urlSchema = z.string().url().optional().or(z.literal(""));

// Hackathon creation schema
export const createHackathonSchema = z
  .object({
    organizationId: z.string().uuid("Invalid organization ID"),
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(100, "Name must be less than 100 characters"),
    slug: z
      .string()
      .min(3, "Slug must be at least 3 characters")
      .max(50, "Slug must be less than 50 characters")
      .regex(slugRegex, "Slug must contain only lowercase letters, numbers, and hyphens"),
    description: z.string().optional(),
    shortDescription: z
      .string()
      .max(200, "Short description must be less than 200 characters")
      .optional(),
    logoUrl: urlSchema,
    locationName: z.string().max(200, "Location must be less than 200 characters").optional(),
    websiteUrl: urlSchema,
    startAt: z.string().datetime().optional(),
    endAt: z.string().datetime().optional(),
    registrationStartAt: z.string().datetime().optional(),
    registrationEndAt: z.string().datetime().optional(),
    maxParticipants: z.coerce
      .number()
      .int()
      .positive("Maximum participants must be a positive number")
      .optional(),
    maxTeamSize: z.coerce
      .number()
      .int()
      .positive("Maximum team size must be a positive number")
      .optional(),
    timezone: z.string().default("UTC"),
  })
  .refine(
    (data) => {
      if (data.startAt && data.endAt) {
        return new Date(data.startAt) < new Date(data.endAt);
      }
      return true;
    },
    {
      message: "Start date must be before end date",
      path: ["endAt"],
    }
  )
  .refine(
    (data) => {
      if (data.registrationStartAt && data.registrationEndAt) {
        return new Date(data.registrationStartAt) < new Date(data.registrationEndAt);
      }
      return true;
    },
    {
      message: "Registration start must be before registration end",
      path: ["registrationEndAt"],
    }
  )
  .refine(
    (data) => {
      if (data.registrationEndAt && data.startAt) {
        return new Date(data.registrationEndAt) <= new Date(data.startAt);
      }
      return true;
    },
    {
      message: "Registration must end before or when hackathon starts",
      path: ["registrationEndAt"],
    }
  );

// Hackathon update schema (all fields optional except ID)
export const updateHackathonSchema = z
  .object({
    id: z.string().uuid("Invalid hackathon ID"),
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(100, "Name must be less than 100 characters")
      .optional(),
    slug: z
      .string()
      .min(3, "Slug must be at least 3 characters")
      .max(50, "Slug must be less than 50 characters")
      .regex(slugRegex, "Slug must contain only lowercase letters, numbers, and hyphens")
      .optional(),
    description: z.string().optional(),
    shortDescription: z
      .string()
      .max(200, "Short description must be less than 200 characters")
      .optional(),
    logoUrl: urlSchema,
    locationName: z.string().max(200, "Location must be less than 200 characters").optional(),
    websiteUrl: urlSchema,
    startAt: z.string().datetime().optional().nullable(),
    endAt: z.string().datetime().optional().nullable(),
    registrationStartAt: z.string().datetime().optional().nullable(),
    registrationEndAt: z.string().datetime().optional().nullable(),
    maxParticipants: z.coerce.number().int().positive().optional().nullable(),
    maxTeamSize: z.coerce.number().int().positive().optional().nullable(),
    timezone: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.startAt && data.endAt) {
        return new Date(data.startAt) < new Date(data.endAt);
      }
      return true;
    },
    {
      message: "Start date must be before end date",
      path: ["endAt"],
    }
  )
  .refine(
    (data) => {
      if (data.registrationStartAt && data.registrationEndAt) {
        return new Date(data.registrationStartAt) < new Date(data.registrationEndAt);
      }
      return true;
    },
    {
      message: "Registration start must be before registration end",
      path: ["registrationEndAt"],
    }
  )
  .refine(
    (data) => {
      if (data.registrationEndAt && data.startAt) {
        return new Date(data.registrationEndAt) <= new Date(data.startAt);
      }
      return true;
    },
    {
      message: "Registration must end before or when hackathon starts",
      path: ["registrationEndAt"],
    }
  );

// Status transition schema
export const statusTransitionSchema = z.object({
  id: z.string().uuid("Invalid hackathon ID"),
  newStatus: z.enum(["draft", "published", "live", "completed", "cancelled", "archived"]),
});

// Helper function to generate slug from name
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-"); // Replace multiple hyphens with single hyphen
}

// Valid status transitions map
export const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  draft: ["published", "cancelled"],
  published: ["live", "cancelled"],
  live: ["completed", "cancelled"],
  completed: ["archived"],
  cancelled: ["archived"],
  archived: [],
};

// Check if status transition is valid
export function isValidStatusTransition(
  currentStatus: string,
  newStatus: string
): boolean {
  const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus] || [];
  return validTransitions.includes(newStatus);
}

export type CreateHackathonInput = z.infer<typeof createHackathonSchema>;
export type UpdateHackathonInput = z.infer<typeof updateHackathonSchema>;
export type StatusTransitionInput = z.infer<typeof statusTransitionSchema>;
