import { z } from "zod";

/**
 * Query signed OAuth Better Auth pada hosted login/register.
 * Parameter seperti `ba_param` dan `resource` bisa muncul berulang → array di TanStack Router.
 */
const tenantOAuthSearchParamValue = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.union([z.string(), z.number(), z.boolean()])),
]);

export const tenantOAuthSearchSchema = z
  .object({
    redirect: z.string().optional(),
  })
  .catchall(tenantOAuthSearchParamValue);