import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const s = await getSession(req); if (!s || s.role!=='PROFESSOR') return NextResponse.json({error:'Unauthorized'},{status:401});
  const me = await prisma.professor.findFirst({ where:{ userId: s.sub } });
  if (!me) return NextResponse.json({students:[], topics:[]});
  const url = new URL(req.url); const q = (url.searchParams.get('q')||'').trim();
  const students = await prisma.student.findMany({ where:{ thesis:null, OR: q?[{am:{contains:q}},{firstName:{contains:q}},{lastName:{contains:q}}]:undefined }, select:{id:true,am:true,firstName:true,lastName:true}, take:20 });
  const topics = await prisma.topic.findMany({ where:{ supervisorId: me.id, status:'AVAILABLE', thesis:null, OR: q?[{title:{contains:q}},{summary:{contains:q}}]:undefined }, select:{id:true,title:true,summary:true}, take:20 });
  return NextResponse.json({ students, topics });
}

export async function POST(req: NextRequest) {
  const s = await getSession(req); if (!s || s.role!=='PROFESSOR') return NextResponse.json({error:'Unauthorized'},{status:401});
  const me = await prisma.professor.findFirst({ where:{ userId: s.sub } });
  const b = await req.json().catch(()=>null) as {studentId?:string; topicId?:string};
  if (!me || !b?.studentId || !b?.topicId) return NextResponse.json({error:'Bad request'},{status:400});
  const st = await prisma.student.findUnique({ where:{ id: b.studentId }, include:{ thesis:true } });
  if (!st || st.thesis) return NextResponse.json({error:'Invalid student'},{status:400});
  const tp = await prisma.topic.findUnique({ where:{ id: b.topicId }, include:{ thesis:true } });
  if (!tp || tp.supervisorId!==me.id || tp.status!=='AVAILABLE' || tp.thesis) return NextResponse.json({error:'Invalid topic'},{status:400});
  const th = await prisma.thesis.create({ data:{ studentId: st.id, supervisorId: me.id, topicId: tp.id, status:'UNDER_ASSIGNMENT' } });
  return NextResponse.json({ ok:true, id: th.id });
}