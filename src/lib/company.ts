/**
 * Registered business identity. One source of truth for every surface that
 * names the company: footer, legal pages, structured data and the partner
 * dashboard's public copy.
 *
 * Source: Udyam Registration Certificate UDYAM-GJ-04-0097987, printed
 * 2026-12-04. The enterprise is a proprietorship of Fenil Kapilbhai
 * Nasariwala, so there is no company number, CIN or GSTIN to publish.
 *
 * Deliberately not here: PAN, bank details and government-portal credentials.
 * Meta verification reads those from the certificate and the Business Manager,
 * not from the public site.
 */
export const company = {
  /** Registered name of the enterprise, as printed on the Udyam certificate. */
  legalName: "Kaplun",
  /** Trading name used across the site. */
  brandName: "Kaplun",
  entityType: "Proprietorship",
  proprietor: "Fenil Kapilbhai Nasariwala",
  udyam: "UDYAM-GJ-04-0097987",
  /** Date of incorporation / registration of the enterprise. */
  incorporatedOn: "2026-04-17",
  /** Date the Udyam registration was issued. */
  udyamIssuedOn: "2026-12-04",
  /** Email registered with Udyam; `privacy@kaplun.tech` forwards here. */
  email: "fenilmodi4820@gmail.com",
  phone: "+91 79846 30511",
  phoneE164: "+917984630511",
  privacyEmail: "privacy@kaplun.tech",
  supportEmail: "team@kaplun.tech",
  address: {
    street: "36, N.R. Park",
    locality: "Deesa",
    block: "5",
    district: "Banas Kantha",
    region: "Gujarat",
    postalCode: "385535",
    country: "India",
    countryCode: "IN",
  },
} as const;

/** Address lines, in postal order, for display blocks. */
export const companyAddressLines = [
  company.address.street,
  `${company.address.locality}, ${company.address.district}`,
  `${company.address.region} ${company.address.postalCode}`,
  company.address.country,
] as const;

/** Single-line postal address used inside legal prose. */
export const companyAddress = companyAddressLines.join(", ");

/** Legal identity sentence used where prose must name the operating entity. */
export const companyLegalDescription = `${company.legalName}, a ${company.entityType.toLowerCase()} of ${company.proprietor}, ${companyAddress} (Udyam Registration No. ${company.udyam})`;
