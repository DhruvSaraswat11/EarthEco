import { IUser, levelForXp } from "@/models/User";

/** Strips sensitive fields and adds derived level info before sending a user to the client. */
export function publicUser(user: IUser) {
  const { level, xpIntoLevel, xpForNextLevel } = levelForXp(user.xp);
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    kgRecycled: user.kgRecycled,
    co2Saved: user.co2Saved,
    devicesCount: user.devicesCount,
    xp: user.xp,
    level,
    xpIntoLevel,
    xpForNextLevel,
  };
}
