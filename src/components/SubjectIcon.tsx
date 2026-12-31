import Image from "next/image";

const subjectIcons = [
  { match: ["ilmu pengetahuan alam", "ipa", "science"], src: "/01-ilmu-pengetahuan-alam.png" },
  { match: ["bahasa inggris", "english"], src: "/02-bahasa-inggris.png" },
  { match: ["sejarah", "history"], src: "/03-sejarah.png" },
  { match: ["geografi", "geography"], src: "/04-geografi.png" },
  { match: ["fisika", "physics"], src: "/05-fisika.png" },
  { match: ["kimia", "chemistry"], src: "/06-kimia.png" },
  { match: ["biologi", "biology"], src: "/07-biologi.png" },
  { match: ["informatika", "komputer", "computer science"], src: "/08-informatika.png" },
  { match: ["seni budaya", "seni", "arts"], src: "/09-seni-budaya.png" },
  { match: ["matematika", "mathematics", "math"], src: "/10-matematika.png" },
] as const;

export const getSubjectIconSrc = (name?: string | null): string => {
  const normalizedName = (name ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID")
    .trim();

  return (
    subjectIcons.find(({ match }) =>
      match.some((keyword) => normalizedName.includes(keyword)),
    )?.src ?? "/subject.png"
  );
};

export default function SubjectIcon({
  name,
  size = 36,
  className = "",
}: {
  name?: string | null;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={getSubjectIconSrc(name)}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
