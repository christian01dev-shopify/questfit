import type {GameState} from "./types";
import {programTemplates} from "./presets";
export const xpForLevel=(level:number)=>500+(level-1)*150;
export function getLevel(totalXp:number){let level=1,spent=0;while(totalXp-spent>=xpForLevel(level)){spent+=xpForLevel(level);level++}return{level,current:totalXp-spent,required:xpForLevel(level)}}
export function activeEnrollment(state:GameState){return state.programEnrollments?.find(e=>e.status==="active")}
export function registerProgramCompletion(state:GameState,workoutId:string):GameState{
 const workout=state.workouts.find(w=>w.id===workoutId);if(!workout?.programEnrollmentId||!workout.programSessionId)return state;
 let bonus=0;const enrollments=(state.programEnrollments??[]).map(enrollment=>{if(enrollment.id!==workout.programEnrollmentId||enrollment.completedSessionIds.includes(workout.programSessionId!))return enrollment;
  const completed=[...enrollment.completedSessionIds,workout.programSessionId!],program=programTemplates.find(p=>p.id===enrollment.programId),week=program?.weeks.find(w=>w.week===enrollment.currentWeek),weekDone=week?.sessions.every(s=>completed.includes(s.id));
  if(weekDone&&enrollment.currentWeek===4){bonus=program?.completionXp??0;return{...enrollment,completedSessionIds:completed,status:"completed" as const,completedAt:new Date().toISOString()}}
  return{...enrollment,completedSessionIds:completed,currentWeek:weekDone?enrollment.currentWeek+1:enrollment.currentWeek};
 });return{...state,xp:state.xp+bonus,programEnrollments:enrollments};
}
export const initialState:GameState={xp:1240,streak:4,workouts:[{id:"00000000-0000-4000-8000-000000000001",title:"Upper Body Power",tag:"Strength",createdAt:new Date().toISOString(),exercises:[{id:"00000000-0000-4000-8000-000000000011",name:"Push-ups",sets:3,reps:12,xp:60,completed:false},{id:"00000000-0000-4000-8000-000000000012",name:"Dumbbell rows",sets:3,reps:10,xp:70,completed:false},{id:"00000000-0000-4000-8000-000000000013",name:"Shoulder press",sets:3,reps:10,xp:70,completed:false}]},{id:"00000000-0000-4000-8000-000000000002",title:"Morning Mobility",tag:"Recovery",createdAt:new Date(Date.now()-86400000).toISOString(),completedAt:new Date(Date.now()-86400000).toISOString(),exercises:[{id:"00000000-0000-4000-8000-000000000021",name:"Full body flow",sets:1,reps:15,xp:80,completed:true}]}],rewards:[{id:"00000000-0000-4000-8000-000000000031",title:"New workout playlist",level:3},{id:"00000000-0000-4000-8000-000000000032",title:"Fresh training shoes",level:5},{id:"00000000-0000-4000-8000-000000000033",title:"Weekend adventure",level:8}]};
