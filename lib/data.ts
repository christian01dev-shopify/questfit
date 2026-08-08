import {supabase} from "./supabase";
import type {GameState} from "./types";

export async function loadCloudState(userId:string):Promise<GameState|null>{
 if(!supabase)return null;
 const [{data:profile},{data:workouts},{data:rewards},{data:enrollments},{data:nutrition},{data:mealEnrollments},{data:checkins}]=await Promise.all([
  supabase.from("profiles").select("xp,streak").eq("id",userId).single(),
  supabase.from("workouts").select("id,title,tag,created_at,completed_at,goal,source_template_id,program_enrollment_id,program_week,program_session_id,exercises(id,name,sets,reps,xp,completed)").eq("user_id",userId).order("created_at",{ascending:false}),
  supabase.from("rewards").select("id,title,unlock_level").eq("user_id",userId).order("unlock_level"),
  supabase.from("program_enrollments").select("id,program_id,current_week,status,completed_session_ids,started_at,completed_at").eq("user_id",userId),
  supabase.from("nutrition_profiles").select("*").eq("user_id",userId).maybeSingle(),
  supabase.from("meal_plan_enrollments").select("*").eq("user_id",userId),
  supabase.from("meal_checkins").select("*").eq("user_id",userId)
 ]);
 if(!profile||(!workouts?.length&&!rewards?.length))return null;
 return {xp:profile.xp,streak:profile.streak,workouts:(workouts??[]).map((w:any)=>({id:w.id,title:w.title,tag:w.tag,createdAt:w.created_at,completedAt:w.completed_at??undefined,goal:w.goal??undefined,sourceTemplateId:w.source_template_id??undefined,programEnrollmentId:w.program_enrollment_id??undefined,programWeek:w.program_week??undefined,programSessionId:w.program_session_id??undefined,exercises:w.exercises??[]})),rewards:(rewards??[]).map(r=>({id:r.id,title:r.title,level:r.unlock_level})),programEnrollments:(enrollments??[]).map(e=>({id:e.id,programId:e.program_id,currentWeek:e.current_week,status:e.status,completedSessionIds:e.completed_session_ids??[],startedAt:e.started_at,completedAt:e.completed_at??undefined})),nutritionProfile:nutrition?{age:nutrition.age,sex:nutrition.sex,heightCm:nutrition.height_cm,weightKg:nutrition.weight_kg,activityLevel:nutrition.activity_level,goal:nutrition.goal,budgetTier:nutrition.budget_tier,targetCalories:nutrition.target_calories,targetProtein:nutrition.target_protein,acceptedDisclaimer:nutrition.accepted_disclaimer,updatedAt:nutrition.updated_at}:undefined,mealPlanEnrollments:(mealEnrollments??[]).map(e=>({id:e.id,planId:e.plan_id,status:e.status,startedAt:e.started_at,currentDay:e.current_day})),mealCheckIns:(checkins??[]).map(c=>({id:c.id,enrollmentId:c.enrollment_id,mealId:c.meal_id,planDay:c.plan_day,localDate:c.local_date,completedAt:c.completed_at})),nutritionStreak:nutrition?.nutrition_streak??0,lastNutritionDate:nutrition?.last_nutrition_date??undefined,shoppingListState:nutrition?.shopping_list_state??{}};
}

export async function saveCloudState(userId:string,state:GameState){
 if(!supabase)return;
 await supabase.from("profiles").update({xp:state.xp,streak:state.streak}).eq("id",userId);
 if(state.workouts.length){
  await supabase.from("workouts").upsert(state.workouts.map(w=>({id:w.id,user_id:userId,title:w.title,tag:w.tag,created_at:w.createdAt,completed_at:w.completedAt??null,goal:w.goal??null,source_template_id:w.sourceTemplateId??null,program_enrollment_id:w.programEnrollmentId??null,program_week:w.programWeek??null,program_session_id:w.programSessionId??null})));
  const exercises=state.workouts.flatMap(w=>w.exercises.map(e=>({id:e.id,workout_id:w.id,name:e.name,sets:e.sets,reps:e.reps,xp:e.xp,completed:e.completed})));
  if(exercises.length)await supabase.from("exercises").upsert(exercises);
 }
 if(state.rewards.length)await supabase.from("rewards").upsert(state.rewards.map(r=>({id:r.id,user_id:userId,title:r.title,unlock_level:r.level})));
 if(state.programEnrollments?.length)await supabase.from("program_enrollments").upsert(state.programEnrollments.map(e=>({id:e.id,user_id:userId,program_id:e.programId,current_week:e.currentWeek,status:e.status,completed_session_ids:e.completedSessionIds,started_at:e.startedAt,completed_at:e.completedAt??null})));
 if(state.nutritionProfile)await supabase.from("nutrition_profiles").upsert({user_id:userId,age:state.nutritionProfile.age,sex:state.nutritionProfile.sex,height_cm:state.nutritionProfile.heightCm,weight_kg:state.nutritionProfile.weightKg,activity_level:state.nutritionProfile.activityLevel,goal:state.nutritionProfile.goal,budget_tier:state.nutritionProfile.budgetTier,target_calories:state.nutritionProfile.targetCalories,target_protein:state.nutritionProfile.targetProtein,accepted_disclaimer:state.nutritionProfile.acceptedDisclaimer,nutrition_streak:state.nutritionStreak??0,last_nutrition_date:state.lastNutritionDate??null,shopping_list_state:state.shoppingListState??{},updated_at:state.nutritionProfile.updatedAt});
 if(state.mealPlanEnrollments?.length)await supabase.from("meal_plan_enrollments").upsert(state.mealPlanEnrollments.map(e=>({id:e.id,user_id:userId,plan_id:e.planId,status:e.status,started_at:e.startedAt,current_day:e.currentDay})));
 if(state.mealCheckIns?.length)await supabase.from("meal_checkins").upsert(state.mealCheckIns.map(c=>({id:c.id,user_id:userId,enrollment_id:c.enrollmentId,meal_id:c.mealId,plan_day:c.planDay,local_date:c.localDate,completed_at:c.completedAt})));
}
