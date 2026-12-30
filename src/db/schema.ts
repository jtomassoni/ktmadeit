import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const businessModeEnum = pgEnum("business_mode", [
  "PRELAUNCH",
  "OPEN",
  "COOKIES_PAUSED",
  "WOODSHOP_PAUSED",
  "VACATION",
]);

export const fulfillmentTypeEnum = pgEnum("fulfillment_type", [
  "LOCAL_DELIVERY",
  "SHIPPING",
  "PICKUP",
  "MARKET",
]);

export const productStatusEnum = pgEnum("product_status", [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "PENDING",
  "PAID",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
]);

export const fulfillmentStatusEnum = pgEnum("fulfillment_status", [
  "PENDING",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);

export const articleStatusEnum = pgEnum("article_status", [
  "DRAFT",
  "PENDING_REVIEW",
  "CHANGES_REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
]);

export const marketStatusEnum = pgEnum("market_status", [
  "DRAFT",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
]);

export const shortLinkKindEnum = pgEnum("short_link_kind", [
  "PRODUCT",
  "ARTICLE",
  "MARKET",
  "CAMPAIGN",
]);

export const notificationStatusEnum = pgEnum("notification_status", [
  "PENDING",
  "SENDING",
  "SENT",
  "FAILED",
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
};

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const makers = pgTable("makers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  role: text("role").notNull(),
  bio: text("bio").notNull().default(""),
  photoUrl: text("photo_url"),
  photoAlt: text("photo_alt"),
  socialLinks: jsonb("social_links").$type<Record<string, string>>().default({}),
  isPublic: boolean("is_public").notNull().default(true),
  ...timestamps,
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  fulfillmentDefault: fulfillmentTypeEnum("fulfillment_default").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  ...timestamps,
});

export const inventoryPools = pgTable("inventory_pools", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  available: integer("available").notNull().default(0),
  reserved: integer("reserved").notNull().default(0),
  lowStockThreshold: integer("low_stock_threshold").notNull().default(3),
  lowStockNotified: boolean("low_stock_notified").notNull().default(false),
  soldOutNotified: boolean("sold_out_notified").notNull().default(false),
  ...timestamps,
});

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    sku: text("sku").notNull().unique(),
    shortDescription: text("short_description").notNull().default(""),
    fullDescription: text("full_description").notNull().default(""),
    makerId: text("maker_id")
      .notNull()
      .references(() => makers.id),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id),
    priceCents: integer("price_cents").notNull(),
    compareAtPriceCents: integer("compare_at_price_cents"),
    inventoryPoolId: text("inventory_pool_id").references(() => inventoryPools.id),
    inventoryQuantity: integer("inventory_quantity").notNull().default(0),
    reservedQuantity: integer("reserved_quantity").notNull().default(0),
    inventoryUnitsPerSale: integer("inventory_units_per_sale").notNull().default(1),
    lowStockThreshold: integer("low_stock_threshold").notNull().default(3),
    featured: boolean("featured").notNull().default(false),
    status: productStatusEnum("status").notNull().default("DRAFT"),
    fulfillmentTypes: jsonb("fulfillment_types").$type<string[]>().notNull().default([]),
    processingDays: integer("processing_days").notNull().default(1),
    attributes: jsonb("attributes").$type<Record<string, unknown>>().notNull().default({}),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    relatedProductIds: jsonb("related_product_ids").$type<string[]>().notNull().default([]),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("products_category_idx").on(table.categoryId),
    index("products_status_idx").on(table.status),
    index("products_featured_idx").on(table.featured),
  ],
);

export const productVariants = pgTable("product_variants", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  sku: text("sku").notNull().unique(),
  priceCents: integer("price_cents"),
  inventoryQuantity: integer("inventory_quantity").notNull().default(0),
  reservedQuantity: integer("reserved_quantity").notNull().default(0),
  inventoryUnitsPerSale: integer("inventory_units_per_sale").notNull().default(1),
  attributes: jsonb("attributes").$type<Record<string, unknown>>().notNull().default({}),
  isDefault: boolean("is_default").notNull().default(false),
  ...timestamps,
});

export const productImages = pgTable("product_images", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  alt: text("alt").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  focalX: integer("focal_x").notNull().default(50),
  focalY: integer("focal_y").notNull().default(50),
  width: integer("width"),
  height: integer("height"),
  ...timestamps,
});

export const productTemplates = pgTable("product_templates", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  categoryId: text("category_id").references(() => categories.id),
  makerId: text("maker_id").references(() => makers.id),
  defaults: jsonb("defaults").$type<Record<string, unknown>>().notNull().default({}),
  ...timestamps,
});

export const customers = pgTable("customers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  phone: text("phone"),
  marketingConsent: boolean("marketing_consent").notNull().default(false),
  lifetimeSpendCents: integer("lifetime_spend_cents").notNull().default(0),
  orderCount: integer("order_count").notNull().default(0),
  notes: text("notes"),
  ...timestamps,
});

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    customerId: text("customer_id").references(() => customers.id),
    email: text("email").notNull(),
    status: orderStatusEnum("status").notNull().default("PENDING"),
    merchandiseCents: integer("merchandise_cents").notNull().default(0),
    shippingCents: integer("shipping_cents").notNull().default(0),
    deliveryCents: integer("delivery_cents").notNull().default(0),
    taxCents: integer("tax_cents").notNull().default(0),
    discountCents: integer("discount_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull().default(0),
    refundedCents: integer("refunded_cents").notNull().default(0),
    currency: text("currency").notNull().default("USD"),
    notes: text("notes"),
    giftMessage: text("gift_message"),
    stripeCheckoutSessionId: text("stripe_checkout_session_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    statusTokenHash: text("status_token_hash").notNull(),
    attributionAlias: text("attribution_alias"),
    isTest: boolean("is_test").notNull().default(false),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("orders_status_idx").on(table.status),
    index("orders_email_idx").on(table.email),
  ],
);

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").references(() => products.id),
  variantId: text("variant_id").references(() => productVariants.id),
  makerId: text("maker_id").references(() => makers.id),
  fulfillmentGroupId: text("fulfillment_group_id"),
  name: text("name").notNull(),
  sku: text("sku").notNull(),
  variantName: text("variant_name"),
  description: text("description").notNull().default(""),
  makerName: text("maker_name").notNull().default(""),
  quantity: integer("quantity").notNull(),
  unitPriceCents: integer("unit_price_cents").notNull(),
  commissionRateBps: integer("commission_rate_bps").notNull().default(0),
  attributes: jsonb("attributes").$type<Record<string, unknown>>().notNull().default({}),
  imageUrl: text("image_url"),
  ...timestamps,
});

export const fulfillmentGroups = pgTable("fulfillment_groups", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  type: fulfillmentTypeEnum("type").notNull(),
  status: fulfillmentStatusEnum("status").notNull().default("PENDING"),
  recipientName: text("recipient_name"),
  addressLine1: text("address_line1"),
  addressLine2: text("address_line2"),
  city: text("city"),
  state: text("state"),
  postalCode: text("postal_code"),
  deliveryDate: text("delivery_date"),
  deliveryWindow: text("delivery_window"),
  instructions: text("instructions"),
  marketId: text("market_id").references(() => markets.id),
  feeCents: integer("fee_cents").notNull().default(0),
  carrier: text("carrier"),
  trackingNumber: text("tracking_number"),
  shippedAt: timestamp("shipped_at", { withTimezone: true }),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  ...timestamps,
});

export const inventoryAdjustments = pgTable("inventory_adjustments", {
  id: text("id").primaryKey(),
  productId: text("product_id").references(() => products.id),
  variantId: text("variant_id").references(() => productVariants.id),
  poolId: text("pool_id").references(() => inventoryPools.id),
  quantityDelta: integer("quantity_delta").notNull(),
  reason: text("reason").notNull(),
  administratorId: text("administrator_id").references(() => user.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const inventoryReservations = pgTable(
  "inventory_reservations",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id").references(() => products.id),
    variantId: text("variant_id").references(() => productVariants.id),
    poolId: text("pool_id").references(() => inventoryPools.id),
    quantity: integer("quantity").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("reservations_expires_idx").on(table.expiresAt)],
);

export const authors = pgTable("authors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio").notNull().default(""),
  photoUrl: text("photo_url"),
  photoAlt: text("photo_alt"),
  experience: jsonb("experience").$type<string[]>().notNull().default([]),
  socialLinks: jsonb("social_links").$type<Record<string, string>>().default({}),
  isBusinessByline: boolean("is_business_byline").notNull().default(false),
  ...timestamps,
});

export const blogTopics = pgTable("blog_topics", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  ...timestamps,
});

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    excerpt: text("excerpt").notNull().default(""),
    content: text("content").notNull().default(""),
    featuredImageUrl: text("featured_image_url"),
    featuredImageAlt: text("featured_image_alt"),
    authorId: text("author_id").references(() => authors.id),
    reviewerId: text("reviewer_id").references(() => authors.id),
    topicId: text("topic_id").references(() => blogTopics.id),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    relatedProductIds: jsonb("related_product_ids").$type<string[]>().notNull().default([]),
    relatedArticleIds: jsonb("related_article_ids").$type<string[]>().notNull().default([]),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    canonicalUrl: text("canonical_url"),
    readingTimeMinutes: integer("reading_time_minutes").notNull().default(1),
    status: articleStatusEnum("status").notNull().default("DRAFT"),
    sources: jsonb("sources").$type<string[]>().notNull().default([]),
    editorialNotes: text("editorial_notes"),
    factsToVerify: jsonb("facts_to_verify").$type<string[]>().notNull().default([]),
    importKey: text("import_key").unique(),
    targetPublishDate: text("target_publish_date"),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    meaningfulUpdatedAt: timestamp("meaningful_updated_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("blog_posts_status_idx").on(table.status)],
);

export const markets = pgTable("markets", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  venue: text("venue").notNull().default(""),
  address: text("address").notNull().default(""),
  city: text("city").notNull().default("Denver"),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  hours: text("hours").notNull().default(""),
  boothNumber: text("booth_number"),
  directionsUrl: text("directions_url"),
  organizerUrl: text("organizer_url"),
  photoUrl: text("photo_url"),
  photoAlt: text("photo_alt"),
  featuredProductIds: jsonb("featured_product_ids").$type<string[]>().notNull().default([]),
  description: text("description").notNull().default(""),
  status: marketStatusEnum("status").notNull().default("DRAFT"),
  offersPickup: boolean("offers_pickup").notNull().default(true),
  isDemo: boolean("is_demo").notNull().default(false),
  ...timestamps,
});

export const marketSales = pgTable(
  "market_sales",
  {
    id: text("id").primaryKey(),
    marketId: text("market_id")
      .notNull()
      .references(() => markets.id),
    administratorId: text("administrator_id").references(() => user.id),
    paymentMethod: text("payment_method").notNull(),
    subtotalCents: integer("subtotal_cents").notNull(),
    discountCents: integer("discount_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull(),
    notes: text("notes"),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("market_sales_market_idx").on(table.marketId)],
);

export const marketSaleItems = pgTable("market_sale_items", {
  id: text("id").primaryKey(),
  saleId: text("sale_id")
    .notNull()
    .references(() => marketSales.id, { onDelete: "cascade" }),
  productId: text("product_id").references(() => products.id),
  makerId: text("maker_id").references(() => makers.id),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull(),
  unitPriceCents: integer("unit_price_cents").notNull(),
  commissionRateBps: integer("commission_rate_bps").notNull().default(0),
});

export const subscribers = pgTable("subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  consent: boolean("consent").notNull().default(false),
  source: text("source").notNull().default("website"),
  unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const contactInquiries = pgTable("contact_inquiries", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("NEW"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const shortLinks = pgTable(
  "short_links",
  {
    id: text("id").primaryKey(),
    alias: text("alias").notNull(),
    kind: shortLinkKindEnum("kind").notNull(),
    entityId: text("entity_id"),
    destinationPath: text("destination_path").notNull(),
    campaign: text("campaign"),
    isActive: boolean("is_active").notNull().default(true),
    clickCount: integer("click_count").notNull().default(0),
    uniqueVisitorCount: integer("unique_visitor_count").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("short_links_kind_alias_idx").on(table.kind, table.alias)],
);

export const shortLinkEvents = pgTable(
  "short_link_events",
  {
    id: text("id").primaryKey(),
    shortLinkId: text("short_link_id")
      .notNull()
      .references(() => shortLinks.id, { onDelete: "cascade" }),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).defaultNow().notNull(),
    visitorHash: text("visitor_hash"),
    referrerDomain: text("referrer_domain"),
    source: text("source"),
    campaign: text("campaign"),
    destinationPath: text("destination_path").notNull(),
    isBot: boolean("is_bot").notNull().default(false),
  },
  (table) => [index("short_link_events_link_idx").on(table.shortLinkId)],
);

export const notificationPreferences = pgTable("notification_preferences", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  ...timestamps,
});

export const notificationOutbox = pgTable(
  "notification_outbox",
  {
    id: text("id").primaryKey(),
    dedupeKey: text("dedupe_key").notNull().unique(),
    recipientEmail: text("recipient_email").notNull(),
    template: text("template").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull().default({}),
    status: notificationStatusEnum("status").notNull().default("PENDING"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).defaultNow().notNull(),
    lastError: text("last_error"),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("outbox_status_idx").on(table.status, table.nextAttemptAt)],
);

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const processedWebhooks = pgTable("processed_webhooks", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  eventId: text("event_id").notNull().unique(),
  processedAt: timestamp("processed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const aiUsage = pgTable("ai_usage", {
  id: text("id").primaryKey(),
  purpose: text("purpose").notNull(),
  model: text("model").notNull(),
  inputTokens: integer("input_tokens").notNull().default(0),
  outputTokens: integer("output_tokens").notNull().default(0),
  estimatedCostCents: integer("estimated_cost_cents").notNull().default(0),
  reservedCostCents: integer("reserved_cost_cents").notNull().default(0),
  status: text("status").notNull().default("COMPLETED"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const commissionRates = pgTable("commission_rates", {
  id: text("id").primaryKey(),
  makerId: text("maker_id")
    .notNull()
    .references(() => makers.id),
  rateBps: integer("rate_bps").notNull().default(0),
  effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const commissionSettlements = pgTable("commission_settlements", {
  id: text("id").primaryKey(),
  makerId: text("maker_id")
    .notNull()
    .references(() => makers.id),
  periodStart: timestamp("period_start", { withTimezone: true }).notNull(),
  periodEnd: timestamp("period_end", { withTimezone: true }).notNull(),
  amountCents: integer("amount_cents").notNull(),
  status: text("status").notNull().default("UNSETTLED"),
  notes: text("notes"),
  ...timestamps,
});

export const adminActionTokens = pgTable("admin_action_tokens", {
  id: text("id").primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  destination: text("destination").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  redeemedAt: timestamp("redeemed_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const jobRuns = pgTable("job_runs", {
  id: text("id").primaryKey(),
  jobName: text("job_name").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  status: text("status").notNull().default("RUNNING"),
  details: jsonb("details").$type<Record<string, unknown>>().default({}),
});

export const schema = {
  user,
  session,
  account,
  verification,
  makers,
  categories,
  inventoryPools,
  products,
  productVariants,
  productImages,
  productTemplates,
  customers,
  orders,
  orderItems,
  fulfillmentGroups,
  inventoryAdjustments,
  inventoryReservations,
  authors,
  blogTopics,
  blogPosts,
  markets,
  marketSales,
  marketSaleItems,
  subscribers,
  contactInquiries,
  shortLinks,
  shortLinkEvents,
  notificationPreferences,
  notificationOutbox,
  siteSettings,
  processedWebhooks,
  aiUsage,
  commissionRates,
  commissionSettlements,
  adminActionTokens,
  jobRuns,
};
