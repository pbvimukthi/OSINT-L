export type GenderOption = '' | 'Male' | 'Female' | 'Other';

export interface DynamicEntry {
  id: string;
  value: string;
}

export type DynamicFieldKey =
  | 'aliases'
  | 'addresses'
  | 'phones'
  | 'emails'
  | 'locations'
  | 'jobs'
  | 'linkedin'
  | 'degrees'
  | 'certs'
  | 'socials'
  | 'blogs'
  | 'websites'
  | 'github'
  | 'properties'
  | 'businesses'
  | 'courts'
  | 'politics'
  | 'family'
  | 'friends'
  | 'relationships'
  | 'hobbies'
  | 'travel'
  | 'shopping'
  | 'beliefs';

export interface CVFormData {
  // Personal Identifiers (single-value)
  fullName: string;
  dob: string;
  age: string;
  gender: GenderOption;
  nationality: string;

  // Dynamic repeatable fields (exact 24 original fields)
  aliases: DynamicEntry[];
  addresses: DynamicEntry[];
  phones: DynamicEntry[];
  emails: DynamicEntry[];
  locations: DynamicEntry[];
  jobs: DynamicEntry[];
  linkedin: DynamicEntry[];
  degrees: DynamicEntry[];
  certs: DynamicEntry[];
  socials: DynamicEntry[];
  blogs: DynamicEntry[];
  websites: DynamicEntry[];
  github: DynamicEntry[];
  properties: DynamicEntry[];
  businesses: DynamicEntry[];
  courts: DynamicEntry[];
  politics: DynamicEntry[];
  family: DynamicEntry[];
  friends: DynamicEntry[];
  relationships: DynamicEntry[];
  hobbies: DynamicEntry[];
  travel: DynamicEntry[];
  shopping: DynamicEntry[];
  beliefs: DynamicEntry[];

  // Extra Notes
  extraNotes: string;
}

export interface DynamicFieldConfig {
  key: DynamicFieldKey;
  label: string;
  addButtonLabel: string;
  placeholder: string;
  inputType?: 'text' | 'email' | 'tel' | 'url';
}

export interface CVSectionConfig {
  id: string;
  title: string;
  description: string;
  dynamicFields: DynamicFieldConfig[];
}

export const GENDER_OPTIONS: { value: GenderOption; label: string }[] = [
  { value: '', label: '— Select —' },
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
];

export const DYNAMIC_FIELD_KEYS: DynamicFieldKey[] = [
  'aliases',
  'addresses',
  'phones',
  'emails',
  'locations',
  'jobs',
  'linkedin',
  'degrees',
  'certs',
  'socials',
  'blogs',
  'websites',
  'github',
  'properties',
  'businesses',
  'courts',
  'politics',
  'family',
  'friends',
  'relationships',
  'hobbies',
  'travel',
  'shopping',
  'beliefs',
];

export const CV_SECTIONS: CVSectionConfig[] = [
  {
    id: 'personal-identifiers',
    title: 'Personal Identifiers',
    description: 'Core identity details, aliases, birth date, and nationality.',
    dynamicFields: [
      {
        key: 'aliases',
        label: 'Aliases / Usernames',
        addButtonLabel: '+ Add Alias',
        placeholder: 'Alias/Username',
      },
    ],
  },
  {
    id: 'location-contact',
    title: 'Location & Contact Information',
    description: 'Physical addresses, phone numbers, emails, and GPS coordinates.',
    dynamicFields: [
      {
        key: 'addresses',
        label: 'Home / Previous Addresses',
        addButtonLabel: '+ Add Address',
        placeholder: 'Address',
      },
      {
        key: 'phones',
        label: 'Phone Numbers',
        addButtonLabel: '+ Add Phone',
        placeholder: 'Phone',
        inputType: 'tel',
      },
      {
        key: 'emails',
        label: 'Email Addresses',
        addButtonLabel: '+ Add Email',
        placeholder: 'Email',
        inputType: 'email',
      },
      {
        key: 'locations',
        label: 'GPS / Locations',
        addButtonLabel: '+ Add Location',
        placeholder: 'Location',
      },
    ],
  },
  {
    id: 'professional-educational',
    title: 'Professional & Educational Background',
    description: 'Career history, resume links, academic degrees, and certifications.',
    dynamicFields: [
      {
        key: 'jobs',
        label: 'Employment History / Current Job',
        addButtonLabel: '+ Add Job',
        placeholder: 'Job',
      },
      {
        key: 'linkedin',
        label: 'LinkedIn / Resume URLs',
        addButtonLabel: '+ Add LinkedIn/Resume',
        placeholder: 'LinkedIn/Resume',
        inputType: 'url',
      },
      {
        key: 'degrees',
        label: 'Academic Degrees / Institutions',
        addButtonLabel: '+ Add Degree',
        placeholder: 'Degree/Institution',
      },
      {
        key: 'certs',
        label: 'Certifications / Awards',
        addButtonLabel: '+ Add Certification/Award',
        placeholder: 'Certification/Award',
      },
    ],
  },
  {
    id: 'online-presence',
    title: 'Online Presence & Activity',
    description: 'Social profiles, articles, portfolios, and open-source repositories.',
    dynamicFields: [
      {
        key: 'socials',
        label: 'Social Media Profiles',
        addButtonLabel: '+ Add Social',
        placeholder: 'Social URL',
        inputType: 'url',
      },
      {
        key: 'blogs',
        label: 'Blogs / Forum Posts / Reviews',
        addButtonLabel: '+ Add Blog/Post',
        placeholder: 'Blog/Post',
      },
      {
        key: 'websites',
        label: 'Personal Websites / Portfolios',
        addButtonLabel: '+ Add Website',
        placeholder: 'Website',
        inputType: 'url',
      },
      {
        key: 'github',
        label: 'GitHub Repositories',
        addButtonLabel: '+ Add GitHub',
        placeholder: 'GitHub',
        inputType: 'url',
      },
    ],
  },
  {
    id: 'financial-legal',
    title: 'Financial & Legal Records',
    description: 'Property holdings, business ties, legal records, and political affiliations.',
    dynamicFields: [
      {
        key: 'properties',
        label: 'Property / Real Estate',
        addButtonLabel: '+ Add Property',
        placeholder: 'Property/Real Estate',
      },
      {
        key: 'businesses',
        label: 'Business Registrations / Affiliations',
        addButtonLabel: '+ Add Business',
        placeholder: 'Business',
      },
      {
        key: 'courts',
        label: 'Court Records / Lawsuits',
        addButtonLabel: '+ Add Court Record',
        placeholder: 'Court/Case',
      },
      {
        key: 'politics',
        label: 'Political Donations / Affiliations',
        addButtonLabel: '+ Add Political Info',
        placeholder: 'Political Info',
      },
    ],
  },
  {
    id: 'relationships-social',
    title: 'Relationships & Social Circles',
    description: 'Family connections, close associates, and relationship context.',
    dynamicFields: [
      {
        key: 'family',
        label: 'Family / Relatives',
        addButtonLabel: '+ Add Family',
        placeholder: 'Family Member',
      },
      {
        key: 'friends',
        label: 'Friends / Connections',
        addButtonLabel: '+ Add Friend',
        placeholder: 'Friend/Connection',
      },
      {
        key: 'relationships',
        label: 'Relationship Status / Dating Profiles',
        addButtonLabel: '+ Add Relationship',
        placeholder: 'Relationship',
      },
    ],
  },
  {
    id: 'behavioral-interests',
    title: 'Behavioral & Interest Insights',
    description: 'Hobbies, travel preferences, shopping habits, and personal viewpoints.',
    dynamicFields: [
      {
        key: 'hobbies',
        label: 'Hobbies / Interests',
        addButtonLabel: '+ Add Hobby/Interest',
        placeholder: 'Hobby/Interest',
      },
      {
        key: 'travel',
        label: 'Travel History / Preferences',
        addButtonLabel: '+ Add Travel Info',
        placeholder: 'Travel Info',
      },
      {
        key: 'shopping',
        label: 'Shopping Habits / Wishlists',
        addButtonLabel: '+ Add Shopping Info',
        placeholder: 'Shopping/Wishlist',
      },
      {
        key: 'beliefs',
        label: 'Opinions / Beliefs',
        addButtonLabel: '+ Add Opinion',
        placeholder: 'Opinion/Belief',
      },
    ],
  },
  {
    id: 'extra-notes',
    title: 'Extra Notes',
    description: 'Any additional observations, context, or freeform documentation.',
    dynamicFields: [],
  },
];

export function createEmptyCVFormData(): CVFormData {
  return {
    fullName: '',
    dob: '',
    age: '',
    gender: '',
    nationality: '',
    aliases: [],
    addresses: [],
    phones: [],
    emails: [],
    locations: [],
    jobs: [],
    linkedin: [],
    degrees: [],
    certs: [],
    socials: [],
    blogs: [],
    websites: [],
    github: [],
    properties: [],
    businesses: [],
    courts: [],
    politics: [],
    family: [],
    friends: [],
    relationships: [],
    hobbies: [],
    travel: [],
    shopping: [],
    beliefs: [],
    extraNotes: '',
  };
}

export function createStableId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createDynamicEntry(value = ''): DynamicEntry {
  return {
    id: createStableId('entry'),
    value,
  };
}

export function cloneCVFormData(data: CVFormData): CVFormData {
  const cloned = createEmptyCVFormData();
  cloned.fullName = data.fullName;
  cloned.dob = data.dob;
  cloned.age = data.age;
  cloned.gender = data.gender;
  cloned.nationality = data.nationality;
  cloned.extraNotes = data.extraNotes;

  for (const key of DYNAMIC_FIELD_KEYS) {
    cloned[key] = (data[key] ?? []).map((entry) => ({
      id: entry.id || createStableId('entry'),
      value: entry.value,
    }));
  }

  return cloned;
}
