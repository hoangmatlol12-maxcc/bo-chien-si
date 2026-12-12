const KEY = "bo-chien-si-fight-v1";

export function blank() {
  return { wins: 0, losses: 0, arcade: 0, bestSurvival: 0, bestCombo: 0, mute: false, fighter: "bull", storyAt: 0, party: [], seals: [] };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return { ...blank(), ...JSON.parse(raw) };
  } catch {
    return blank();
  }
}

export function persist(save) {
  localStorage.setItem(KEY, JSON.stringify(save));
}
