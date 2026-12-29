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
      role: "Founder and baker",
      bio: "Katie bakes the cookies.",
    },
    {
      id: "maker_james",
      name: "James",
      slug: "james",
      role: "Woodworker and website developer",
      bio: "James makes the wooden goods and maintains the website.",
    },
  ]).onConflictDoNothing();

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

  await db.insert(inventoryPools).values({
    id: "pool_choc",
    name: "Chocolate chip batch",
    available: 48,
    lowStockThreshold: 3,
  }).onConflictDoNothing();

  const cookieProducts = [
    ["prd_choc_single", "Chocolate chip cookie", "chocolate-chip-cookie", "CK-CHIP1", 400, 1],
    ["prd_choc_half", "Chocolate chip half dozen", "chocolate-chip-half-dozen", "CK-CHIP6", 1000, 6],
    ["prd_choc_dozen", "Chocolate chip dozen", "chocolate-chip-dozen", "CK-CHIP12", 1800, 12],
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
      inventoryPoolId: id.startsWith("prd_choc") ? "pool_choc" : null,
      inventoryQuantity: 24,
      inventoryUnitsPerSale: units,
      featured: true,
      status: "PUBLISHED",
      fulfillmentTypes: ["LOCAL_DELIVERY"],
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
      makerId: "maker_james",
      categoryId: "cat_wood",
      priceCents: price,
      inventoryQuantity: 8,
      featured: id === "prd_spat_1" || id === "prd_tab_1",
      status: "PUBLISHED",
      fulfillmentTypes: ["SHIPPING"],
      publishedAt: new Date(),
      attributes: {
        woodSpecies: "To be confirmed",
        dimensions: "To be confirmed",
      },
    }).onConflictDoNothing();
  }

  await db.insert(authors).values([
    {
      id: "author_katie",
      name: "Katie",
      slug: "katie",
      bio: "Founder and baker.",
    },
    {
      id: "author_james",
      name: "James",
      slug: "james",
      bio: "Woodworker and website developer.",
    },
    {
      id: "author_katie_did",
      name: "Katie Did",
      slug: "katie-did",
      bio: "Business editorial byline.",
      isBusinessByline: true,
    },
  ]).onConflictDoNothing();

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
      authorId: "author_james",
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
    defaults: { fulfillmentTypes: ["LOCAL_DELIVERY"], inventoryUnitsPerSale: 12 },
  }).onConflictDoNothing();

  await setSetting("business", DEFAULT_SETTINGS);
  console.log("Development seed complete");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
