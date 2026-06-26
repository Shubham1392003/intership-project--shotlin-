import { db } from "@/lib/db";
import { Prisma } from "@/app/generated/prisma/client";

export class AuditRepository {
  /**
   * Insert a new administrative audit log record.
   */
  async createLog(data: Prisma.AuditLogUncheckedCreateInput) {
    return db.auditLog.create({
      data,
    });
  }

  /**
   * Fetch the most recent administrative actions.
   */
  async findRecent(take = 20) {
    return db.auditLog.findMany({
      orderBy: { timestamp: "desc" },
      take,
    });
  }
}

export const auditRepository = new AuditRepository();
