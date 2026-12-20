export var TARGET_FIELDS = [
    {
        key: "first_name",
        label: "First Name",
        required: true,
        description: "Given name used in downstream CRM imports."
    },
    {
        key: "last_name",
        label: "Last Name",
        required: true,
        description: "Family name used in downstream CRM imports."
    },
    {
        key: "email",
        label: "Email",
        required: true,
        description: "Primary contact email address."
    },
    {
        key: "company",
        label: "Company",
        required: false,
        description: "Organization or employer."
    },
    {
        key: "phone",
        label: "Phone",
        required: false,
        description: "Preferred phone number."
    },
    {
        key: "city",
        label: "City",
        required: false,
        description: "City for segmentation or routing."
    },
    {
        key: "state",
        label: "State",
        required: false,
        description: "State or region value."
    }
];
