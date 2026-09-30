export const RELATIONSHIP_LABELS: Record<string, string> = {
    SPOUSE_OF: "Hôn phối",
    CHILD_OF: "Con cái của",
    FATHER_OF: "Là cha của",
    MOTHER_OF: "Là mẹ của",
    ADOPTIVE_FATHER_OF: "Cha nuôi của",
    ADOPTIVE_MOTHER_OF: "Mẹ nuôi của",
    ADOPTED_CHILD_OF: "Con nuôi của",
    STEP_FATHER_OF: "Cha dượng của",
    STEP_MOTHER_OF: "Mẹ kế của",
    STEP_CHILD_OF: "Con riêng của",
    GUARDIAN_OF: "Người giám hộ của",
};

export type RelationshipType = keyof typeof RELATIONSHIP_LABELS;
