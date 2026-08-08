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
export const emptyState:GameState={xp:0,streak:0,workouts:[],rewards:[],programEnrollments:[],mealPlanEnrollments:[],mealCheckIns:[],nutritionStreak:0,shoppingListState:{}};
