/** Owners write the reward as a title ("Free filter coffee"). Lowers it for use mid-sentence. */
export const midSentence = (reward: string) => reward.charAt(0).toLowerCase() + reward.slice(1);
