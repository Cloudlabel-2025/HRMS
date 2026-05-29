export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function createUniqueTenantSlug(Tenant, value, excludeId = null) {
  const baseSlug = slugify(value) || "company";
  let slug = baseSlug;
  let suffix = 2;

  const queryForSlug = (currentSlug) => {
    const query = { slug: currentSlug };

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    return query;
  };

  while (await Tenant.exists(queryForSlug(slug))) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return slug;
}

export async function ensureTenantSlug(Tenant, tenant) {
  if (tenant.slug) {
    return tenant.slug;
  }

  const slug = await createUniqueTenantSlug(Tenant, tenant.appName, tenant._id);
  await Tenant.updateOne({ _id: tenant._id }, { $set: { slug } });

  tenant.slug = slug;
  return slug;
}
