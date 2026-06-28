import express from "express";
import { departments, subjects } from "../db/schema";
import { and, eq, ilike, or } from "drizzle-orm/sql/expressions/conditions";
import { sql } from "drizzle-orm/sql/sql";
import { db } from "../db";
import { desc, getTableColumns } from "drizzle-orm";
const router = express.Router();

router.get("/",async (req,res)=> {
    try {
        const {search, department, page =1 , limt = 10}  = req.query;
        const currentPage  = Math.max(1, parseInt(String(page), 10) || 1);
        const limitPerPage = Math.min(Math.max(1, parseInt(String(limt), 10) || 10), 100);

        const offset = (currentPage - 1) * limitPerPage;

        const filterConditions = [];
        //if searhc query is provided , filter by subjec name or subject code 
        if(search) {
            filterConditions.push(
                or(
                    ilike(subjects.name, `%${search}%`),
                    ilike(subjects.code, `%${search}%`)
                )
            );
        }
        if(department) {
            const deptPattern = `%${String(department).replace(/[%_]/g, '\\$&')}%`;
            filterConditions.push(ilike(departments.name, deptPattern));
        }

        const whereClause= filterConditions.length > 0 ? and(...filterConditions) : undefined;

        const countResult = await db
        .select({count:sql<number>`count(*)`})
        .from(subjects)
        .leftJoin(departments, eq(subjects.departmentId, departments.id))
        .where(whereClause);

        const totalCount = countResult[0]?.count || 0;

        const subjectsResult = await db
        .select({
            ...getTableColumns(subjects),
            department: {...getTableColumns(departments)}
        }).from(subjects).leftJoin(departments, eq(subjects.departmentId, departments.id))
        .where(whereClause)
        .orderBy(desc(subjects.createdAt))
        .limit(limitPerPage)
        .offset(offset);

        res.status(200).json({
            data: subjectsResult,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalCount,
                totalPages: Math.ceil(totalCount / limitPerPage)
            }
        });
    }catch(error) {
        console.error('Error fetching subjects:', error);
        res.status(500).json({error: "Internal Server Error"});
    }
})

export default router;