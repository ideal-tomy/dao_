export function interpretNetDiff(diff: number, person = "B"): {
  className: string;
  message: string;
} {
  if (diff > 0) {
    return {
      className: "text-danger",
      message: `${person}さんの差引額がAさんより多くなります。`,
    };
  }
  if (diff < 0) {
    return {
      className: "text-link",
      message: `Aさんの差引額が${person}さんより多くなります。`,
    };
  }
  return {
    className: "text-text",
    message: "2人の差引額は同じです。",
  };
}