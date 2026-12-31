const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageSize = 5 * 1024 * 1024;

type UploadSignature = {
  cloudName: string;
  apiKey: string;
  folder: string;
  timestamp: number;
  signature: string;
};

type CloudinaryUploadResponse = {
  secure_url?: string;
  error?: { message?: string };
};

export const validateProfileImage = (file: File): string | null => {
  if (!allowedImageTypes.has(file.type)) {
    return "Pilih foto JPG, PNG, atau WebP.";
  }
  if (file.size === 0 || file.size > maxImageSize) {
    return "Ukuran foto harus lebih dari 0 dan maksimal 5 MB.";
  }
  return null;
};

export const uploadProfileImageToCloudinary = async (
  file: File,
): Promise<string> => {
  const validationError = validateProfileImage(file);
  if (validationError) throw new Error(validationError);

  const signatureResponse = await fetch("/api/cloudinary/signature", {
    method: "POST",
  });
  const signatureData = (await signatureResponse.json()) as
    | UploadSignature
    | { message?: string };

  if (!signatureResponse.ok || !("signature" in signatureData)) {
    throw new Error(
      "message" in signatureData
        ? signatureData.message ?? "Gagal menyiapkan upload Cloudinary."
        : "Gagal menyiapkan upload Cloudinary.",
    );
  }

  const payload = new FormData();
  payload.set("file", file);
  payload.set("api_key", signatureData.apiKey);
  payload.set("timestamp", String(signatureData.timestamp));
  payload.set("folder", signatureData.folder);
  payload.set("signature", signatureData.signature);

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
    { method: "POST", body: payload },
  );
  const uploadData = (await uploadResponse.json()) as CloudinaryUploadResponse;

  if (!uploadResponse.ok || !uploadData.secure_url) {
    throw new Error(
      uploadData.error?.message ?? "Foto gagal diunggah ke Cloudinary.",
    );
  }

  return uploadData.secure_url;
};
