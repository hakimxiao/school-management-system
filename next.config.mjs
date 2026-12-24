/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Server Action menerima File untuk upload profil (maksimum aplikasi 5 MB).
    // Sediakan ruang untuk overhead multipart/form-data.
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  images: {
    remotePatterns: [{ hostname: "images.pexels.com" }],
  },
};

export default nextConfig;
