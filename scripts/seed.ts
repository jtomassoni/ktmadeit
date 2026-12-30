import { config } from "dotenv";
config({ path: ".env.local" });

import { db } from "../src/db";
import {
  authors,
  blogPosts,
  blogTopics,
  categories,
  inventoryPools,
  makers,
  markets,
  productTemplates,
  products,
  shortLinks,
  user,
} from "../src/db/schema";
import { eq, inArray } from "drizzle-orm";
import { setSetting, DEFAULT_SETTINGS } from "../src/lib/settings";

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed production");
  }

  await db.insert(user).values({
    id: "user_james",
    name: "James",
    email: "jtomassoni@gmail.com",
    emailVerified: true,
  }).onConflictDoNothing();

  const { ensureAdminUsers } = await import("../src/lib/auth");
  await ensureAdminUsers();

  await db.insert(makers).values([
    {
      id: "maker_katie",
      name: "Katie",
      slug: "katie",
      role: "Founder, baker, and woodworker",
      bio: "Katie bakes the cookies and makes the wooden goods.",
    },
  ]).onConflictDoNothing();

  await db
    .update(makers)
    .set({
      role: "Founder, baker, and woodworker",
      bio: "Katie bakes the cookies and makes the wooden goods.",
      updatedAt: new Date(),
    })
    .where(eq(makers.id, "maker_katie"));

  await db.insert(categories).values([
    {
      id: "cat_cookies",
      name: "Cookies",
      slug: "cookies",
      description: "Fresh cookies for local Denver delivery.",
      fulfillmentDefault: "LOCAL_DELIVERY",
      sortOrder: 1,
    },
    {
      id: "cat_wood",
      name: "Handmade Goods",
      slug: "woodworking",
      description: "Wooden kitchen goods made in Denver.",
      fulfillmentDefault: "SHIPPING",
      sortOrder: 2,
    },
  ]).onConflictDoNothing();

  await db.insert(inventoryPools).values([
    {
      id: "pool_choc",
      name: "Chocolate chip batch",
      available: 48,
      lowStockThreshold: 3,
    },
    {
      id: "pool_snick",
      name: "Snickerdoodle batch",
      available: 48,
      lowStockThreshold: 3,
    },
  ]).onConflictDoNothing();

  const cookieProducts = [
    ["prd_choc_single", "Chocolate chip cookie", "chocolate-chip-cookie", "CK-CHIP1", 400, 1],
    ["prd_choc_half", "Chocolate chip half dozen", "chocolate-chip-half-dozen", "CK-CHIP6", 1000, 6],
    ["prd_choc_dozen", "Chocolate chip dozen", "chocolate-chip-dozen", "CK-CHIP12", 1800, 12],
    ["prd_snick_single", "Snickerdoodle cookie", "snickerdoodle-cookie", "CK-SNICK1", 400, 1],
    ["prd_snick_half", "Snickerdoodle half dozen", "snickerdoodle-half-dozen", "CK-SNICK6", 1000, 6],
    ["prd_snick", "Snickerdoodle dozen", "snickerdoodle-dozen", "CK-SNICK12", 1800, 12],
  ] as const;

  for (const [id, name, slug, sku, price, units] of cookieProducts) {
    await db.insert(products).values({
      id,
      name,
      slug,
      sku,
      shortDescription: "Development sample cookie listing. Not a production claim.",
      fullDescription: "This is demonstration data for local development.",
      makerId: "maker_katie",
      categoryId: "cat_cookies",
      priceCents: price,
      inventoryPoolId: id.startsWith("prd_choc")
        ? "pool_choc"
        : id.startsWith("prd_snick")
          ? "pool_snick"
          : null,
      inventoryQuantity: 24,
      inventoryUnitsPerSale: units,
      featured: false,
      status: "PUBLISHED",
      fulfillmentTypes: ["LOCAL_DELIVERY", "MARKET"],
      publishedAt: new Date(),
      attributes: {
        ingredients: "To be confirmed before launch",
        allergens: "To be confirmed before launch",
      },
    }).onConflictDoNothing();
    await db.insert(shortLinks).values({
      id: `lnk_${slug}`,
      alias: slug.replaceAll("-", "").slice(0, 12),
      kind: "PRODUCT",
      entityId: id,
      destinationPath: `/products/${slug}`,
    }).onConflictDoNothing();
  }

  await db
    .update(products)
    .set({ inventoryPoolId: "pool_snick", updatedAt: new Date() })
    .where(inArray(products.id, ["prd_snick", "prd_snick_single", "prd_snick_half"]));

  await db
    .update(products)
    .set({ featured: false, updatedAt: new Date() })
    .where(eq(products.categoryId, "cat_cookies"));

  const holidayProducts = [
    ["prd_holiday_bundle", "Holiday cookie bundle", "holiday-cookie-bundle", "CK-HOLIDAY", 1800, 1, true],
    ["prd_gingerbread", "Gingerbread man cookie", "gingerbread-man-cookie", "CK-GBREAD", 400, 1, true],
    ["prd_snowflake", "Snowflake cookie", "snowflake-cookie", "CK-SNOW", 400, 1, true],
    ["prd_santa", "Santa cookie", "santa-cookie", "CK-SANTA", 400, 1, true],
    ["prd_pink_orn", "Pink ornament cookie", "pink-ornament-cookie", "CK-PINKORN", 400, 1, false],
    ["prd_green_orn", "Green ornament cookie", "green-ornament-cookie", "CK-GREENORN", 400, 1, false],
  ] as const;

  for (const [id, name, slug, sku, price, units, featured] of holidayProducts) {
    await db.insert(products).values({
      id,
      name,
      slug,
      sku,
      shortDescription: "Development sample cookie listing. Not a production claim.",
      fullDescription: "This is demonstration data for local development.",
      makerId: "maker_katie",
      categoryId: "cat_cookies",
      priceCents: price,
      inventoryQuantity: 24,
      inventoryUnitsPerSale: units,
      featured,
      status: "PUBLISHED",
      fulfillmentTypes: ["LOCAL_DELIVERY", "MARKET"],
      publishedAt: new Date(),
      attributes: {
        ingredients: "To be confirmed before launch",
        allergens: "To be confirmed before launch",
      },
    }).onConflictDoUpdate({
      target: products.id,
      set: {
        name,
        slug,
        sku,
        featured,
        status: "PUBLISHED",
        fulfillmentTypes: ["LOCAL_DELIVERY", "MARKET"],
        updatedAt: new Date(),
      },
    });
    await db.insert(shortLinks).values({
      id: `lnk_${slug}`,
      alias: slug.replaceAll("-", "").slice(0, 12),
      kind: "PRODUCT",
      entityId: id,
      destinationPath: `/products/${slug}`,
    }).onConflictDoNothing();
  }

  const woodProducts = [
    ["prd_spat_1", "Everyday spatula", "everyday-spatula", "WD-SPAT1", 2800],
    ["prd_spat_2", "Wide spatula", "wide-spatula", "WD-SPAT2", 3200],
    ["prd_phone_1", "Phone stand", "phone-stand", "WD-PHONE1", 3600],
    ["prd_phone_2", "Angled phone stand", "angled-phone-stand", "WD-PHONE2", 3800],
    ["prd_tab_1", "Tablet recipe stand", "tablet-recipe-stand", "WD-TAB1", 5400],
    ["prd_tab_2", "Wide tablet stand", "wide-tablet-stand", "WD-TAB2", 5800],
  ] as const;

  for (const [id, name, slug, sku, price] of woodProducts) {
    await db.insert(products).values({
      id,
      name,
      slug,
      sku,
      shortDescription: "Development sample woodworking listing. Dimensions to be confirmed.",
      fullDescription: "This is demonstration data for local development.",
      makerId: "maker_katie",
      categoryId: "cat_wood",
      priceCents: price,
      inventoryQuantity: 8,
      featured: id === "prd_spat_1" || id === "prd_tab_1",
      status: "PUBLISHED",
      fulfillmentTypes: ["SHIPPING", "MARKET"],
      publishedAt: new Date(),
      attributes: {
        woodSpecies: "To be confirmed",
        dimensions: "To be confirmed",
      },
    }).onConflictDoNothing();
  }

  await db
    .update(products)
    .set({ makerId: "maker_katie", updatedAt: new Date() })
    .where(eq(products.categoryId, "cat_wood"));

  await db
    .update(makers)
    .set({ isPublic: false, updatedAt: new Date() })
    .where(eq(makers.id, "maker_james"));

  await db.insert(authors).values([
    {
      id: "author_katie",
      name: "Katie",
      slug: "katie",
      bio: "Founder, baker, and woodworker.",
    },
    {
      id: "author_katie_did",
      name: "Katie Did",
      slug: "katie-did",
      bio: "Business editorial byline.",
      isBusinessByline: true,
    },
  ]).onConflictDoNothing();

  await db
    .update(authors)
    .set({
      bio: "Founder, baker, and woodworker.",
      updatedAt: new Date(),
    })
    .where(eq(authors.id, "author_katie"));

  await db
    .update(blogPosts)
    .set({ authorId: "author_katie", updatedAt: new Date() })
    .where(eq(blogPosts.id, "post_stand"));

  await db
    .update(blogPosts)
    .set({ reviewerId: null, updatedAt: new Date() })
    .where(eq(blogPosts.reviewerId, "author_james"));

  await db.delete(authors).where(eq(authors.id, "author_james"));

  await db.insert(blogTopics).values([
    { id: "topic_denver", name: "Denver cookies and delivery", slug: "denver-cookies" },
    { id: "topic_baking", name: "Baking and cookie storage", slug: "baking" },
    { id: "topic_wood", name: "Handmade woodworking", slug: "woodworking" },
  ]).onConflictDoNothing();

  await db.insert(blogPosts).values([
    {
      id: "post_meet",
      title: "Who made that? Katie Did.",
      slug: "meet-katie-did-denver",
      excerpt: "The short story behind the name.",
      content: "<p>Who made those cookies?</p><p>Katie did.</p>",
      authorId: "author_katie_did",
      topicId: "topic_denver",
      status: "PENDING_REVIEW",
      importKey: "meet-katie-did-denver",
    },
    {
      id: "post_party",
      title: "How many cookies should you bring to a party?",
      slug: "how-many-cookies-for-a-party",
      excerpt: "A practical serving guide.",
      content: "<p>A simple starting point is two cookies per person if other desserts are present.</p>",
      authorId: "author_katie",
      topicId: "topic_baking",
      status: "PENDING_REVIEW",
      importKey: "how-many-cookies-for-a-party",
    },
    {
      id: "post_stand",
      title: "Will your phone or iPad fit a wooden recipe stand?",
      slug: "measure-phone-ipad-wooden-recipe-stand",
      excerpt: "How to measure a device with its case.",
      content: "<p>Measure the device with the case on, then compare that thickness to the stand groove.</p>",
      authorId: "author_katie",
      topicId: "topic_wood",
      status: "PENDING_REVIEW",
      importKey: "measure-phone-ipad-wooden-recipe-stand",
    },
  ]).onConflictDoNothing();

  const now = Date.now();
  await db.insert(markets).values([
    {
      id: "mkt_1",
      name: "Sample Saturday market",
      slug: "sample-saturday-market",
      venue: "Demo venue",
      city: "Denver",
      startsAt: new Date(now + 7 * 86400000),
      endsAt: new Date(now + 7 * 86400000 + 6 * 3600000),
      description: "Development-only sample event. Do not publish as a real appearance.",
      status: "DRAFT",
      isDemo: true,
    },
    {
      id: "mkt_2",
      name: "Sample evening market",
      slug: "sample-evening-market",
      venue: "Demo venue",
      city: "Denver",
      startsAt: new Date(now + 14 * 86400000),
      endsAt: new Date(now + 14 * 86400000 + 4 * 3600000),
      description: "Development-only sample event.",
      status: "DRAFT",
      isDemo: true,
    },
    {
      id: "mkt_3",
      name: "Sample holiday market",
      slug: "sample-holiday-market",
      venue: "Demo venue",
      city: "Denver",
      startsAt: new Date(now + 21 * 86400000),
      endsAt: new Date(now + 21 * 86400000 + 5 * 3600000),
      description: "Development-only sample event.",
      status: "DRAFT",
      isDemo: true,
    },
  ]).onConflictDoNothing();

  await db.insert(productTemplates).values({
    id: "tmpl_cookie",
    name: "Cookie dozen",
    categoryId: "cat_cookies",
    makerId: "maker_katie",
    defaults: { fulfillmentTypes: ["LOCAL_DELIVERY", "MARKET"], inventoryUnitsPerSale: 12 },
  }).onConflictDoNothing();

  await setSetting("business", DEFAULT_SETTINGS);
  console.log("Development seed complete");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
