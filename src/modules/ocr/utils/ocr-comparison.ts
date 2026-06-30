export function compareOcrWithStudent(
  ocr: any,
  student: any,
) {
  const normalize = (value: string | null | undefined) =>
    value?.toLowerCase().replace(/\s+/g, ' ').trim() ?? '';

  const comparison = {
    name:
      normalize(ocr.name) ===
      normalize(
        `${student.firstName ?? ''} ${student.lastName ?? ''}`,
      ),

    dob:
      ocr.dob ===
      student.dateOfBirth?.toLocaleDateString('en-GB'),

    gender:
      normalize(ocr.gender) ===
      normalize(student.gender),

    aadhaar:
      normalize(ocr.aadhar) ===
      normalize(student.aadhaarNumber),
  };

  let score = 0;

  if (comparison.name) score += 30;
  if (comparison.dob) score += 30;
  if (comparison.gender) score += 20;
  if (comparison.aadhaar) score += 20;

  return {
    comparison,
    confidence: score,
  };
}