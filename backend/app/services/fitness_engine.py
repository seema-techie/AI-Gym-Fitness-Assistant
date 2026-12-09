"""Domain engines for personalized workout split generation and nutrition/macro planning."""

from typing import Literal

GoalType = Literal["fat_loss", "muscle_gain", "strength", "endurance"]
LevelType = Literal["beginner", "intermediate", "advanced"]
EquipmentType = Literal["full_gym", "dumbbells", "bodyweight", "home_gym"]
DietType = Literal["balanced", "high_protein", "vegetarian", "vegan", "keto"]


_EXERCISE_LIBRARY = {
    "full_gym": {
        "push": [
            ("Barbell Bench Press", "Chest / Anterior Delts", "Retract shoulder blades, drive feet into floor."),
            ("Incline Dumbbell Press", "Upper Chest", "30-degree bench angle, 2-second controlled lower."),
            ("Overhead Barbell Press", "Shoulders", "Brace core tight; press straight past chin."),
            ("Cable Lateral Raises", "Medial Delts", "Lead with elbows to shoulder height, no swing."),
            ("Rope Tricep Pushdowns", "Triceps", "Pin elbows to ribs, lock out cleanly."),
        ],
        "pull": [
            ("Weighted Pull-Ups / Lat Pulldown", "Lats / Upper Back", "Pull elbows toward hips, full stretch at top."),
            ("Chest-Supported Barbell / T-Bar Row", "Mid Back", "Pause 1 second at peak contraction."),
            ("Seated Cable Row", "Rhomboids / Lats", "Keep torso tall, avoid rounding lower back."),
            ("Face Pulls", "Rear Delts / Rotator Cuff", "Pull rope toward forehead with external rotation."),
            ("Incline Dumbbell Curls", "Biceps", "Keep upper arm perpendicular to floor."),
        ],
        "legs": [
            ("Barbell Back Squat", "Quads / Glutes", "Break at hips and knees together; hit parallel."),
            ("Romanian Deadlift", "Hamstrings / Glutes", "Hinge back with soft knees, keep bar on thighs."),
            ("Leg Press", "Quads", "Control descent without lifting lower back off pad."),
            ("Walking Dumbbell Lunges", "Glutes / Quads", "Drive through front heel, upright torso."),
            ("Standing Calf Raises", "Calves", "2-second pause at bottom stretch."),
        ],
        "conditioning": [
            ("Assault Bike / Row Intervals", "Cardio / Power", "30s hard effort, 60s easy recovery."),
            ("Hanging Leg Raises", "Core", "Control swing, curl pelvis upward."),
            ("Farmer's Carries", "Grip / Core", "Tall posture, brisk controlled steps."),
        ],
    },
    "dumbbells": {
        "push": [
            ("Flat Dumbbell Bench Press", "Chest", "45-degree elbow tuck, full stretch at bottom."),
            ("Incline Dumbbell Flyes / Press", "Upper Chest", "Control eccentric for 2-3 seconds."),
            ("Seated Dumbbell Shoulder Press", "Shoulders", "Stack wrists directly over elbows."),
            ("Dumbbell Lateral Raises", "Medial Delts", "Slight forward lean, control the descent."),
            ("Overhead Dumbbell Tricep Extension", "Triceps", "Keep elbows pointed forward."),
        ],
        "pull": [
            ("Single-Arm Dumbbell Row", "Lats / Mid Back", "Pull dumbbell toward hip pocket."),
            ("Chest-Supported Dumbbell Row", "Upper Back", "Squeeze shoulder blades together at top."),
            ("Dumbbell Pullover", "Lats / Serratus", "Keep slight bend in elbows throughout."),
            ("Rear Delt Dumbbell Flyes", "Rear Delts", "Hinge 70 degrees, sweep weights wide."),
            ("Hammer Curls", "Biceps / Brachialis", "Zero torso momentum; slow lowering."),
        ],
        "legs": [
            ("Goblet Squat", "Quads / Core", "Hold dumbbell at sternum, elbows inside knees."),
            ("Dumbbell Romanian Deadlift", "Hamstrings / Glutes", "Keep dumbbells close to shins."),
            ("Bulgarian Split Squat", "Quads / Glutes", "Long stride for glutes, upright for quads."),
            ("Dumbbell Glute Bridge", "Glutes", "Hold 1 second at peak hip extension."),
            ("Single-Leg Dumbbell Calf Raise", "Calves", "Full range on a step or plate."),
        ],
        "conditioning": [
            ("Dumbbell Thrusters", "Full Body Conditioning", "Fluid drive from squat into overhead press."),
            ("Renegade Rows", "Core / Back", "Keep hips square to the floor."),
            ("Weighted Russian Twists", "Obliques", "Rotate ribcage, not just arms."),
        ],
    },
    "home_gym": {
        "push": [
            ("Dumbbell / Barbell Floor Press", "Chest / Triceps", "Pause triceps lightly on floor each rep."),
            ("Resistance Band / DB Shoulder Press", "Shoulders", "Brace glutes and ribs down."),
            ("Deficit Push-Ups", "Chest / Anterior Delts", "Hands on push-up blocks for extra depth."),
            ("Band / DB Lateral Raises", "Medial Delts", "Smooth tempo, avoid shrugging traps."),
            ("Close-Grip Push-Ups", "Triceps", "Keep elbows tucked near torso."),
        ],
        "pull": [
            ("Pull-Ups / Resistance Band Pulldowns", "Lats", "Initiate pull by depressing scapulae."),
            ("Bent-Over Dumbbell / Band Row", "Mid Back", "Maintain flat neutral back angle."),
            ("Band Face Pulls", "Rear Delts / Posture", "Pull apart at eye level."),
            ("Dumbbell Shrugs", "Upper Traps", "Pause at top for 1 second."),
            ("Alternating Bicep Curls", "Biceps", "Supinate wrist at top of rep."),
        ],
        "legs": [
            ("Goblet / Zercher Squat", "Quads / Core", "Sit deep between heels."),
            ("Dumbbell / Band Romanian Deadlift", "Hamstrings", "Push hips back until deep stretch."),
            ("Reverse Lunges", "Glutes / Quads", "Step back smoothly, tap knee lightly."),
            ("Single-Leg Hip Thrust", "Glutes", "Drive through midfoot, ribs tucked."),
            ("Elevated Calf Raises", "Calves", "Slow 3-second negative."),
        ],
        "conditioning": [
            ("Kettlebell / DB Swings", "Posterior Chain / Cardio", "Snap hips explosively; arms stay relaxed."),
            ("Ab Wheel / Plank Walkouts", "Core", "Prevent lower back from sagging."),
            ("Burpee to Broad Jump", "Power / Conditioning", "Land softly with athletic knee bend."),
        ],
    },
    "bodyweight": {
        "push": [
            ("Tempo Push-Ups (3-1-1)", "Chest / Triceps", "3s lower, 1s pause at bottom, explode up."),
            ("Pike Push-Ups", "Shoulders", "Hips high, lower head forward of hands."),
            ("Decline Push-Ups", "Upper Chest", "Feet elevated on chair or couch."),
            ("Diamond Push-Ups", "Triceps / Inner Chest", "Keep elbows tracking back."),
            ("Pseudo-Planche Leans / Dips", "Anterior Delts / Triceps", "Protract shoulder blades at top."),
        ],
        "pull": [
            ("Pull-Ups / Doorframe Inverted Rows", "Lats / Mid Back", "Lead with chest, squeeze shoulder blades."),
            ("Towel / Table Australian Rows", "Upper Back", "Keep body rigid like a plank."),
            ("Prone Y-T-W Raises", "Rear Delts / Scapulae", "Thumbs up, lift cleanly off floor."),
            ("Isometric Towel Bicep Curls", "Biceps", "Create max self-resistance for 20s."),
            ("Dead Hang / Scapular Pull-Ups", "Grip / Lats", "Depress shoulders without bending elbows."),
        ],
        "legs": [
            ("Tempo Bodyweight Squats", "Quads / Glutes", "3s descent, full depth, drive knees out."),
            ("Bulgarian Split Squats (Chair)", "Quads / Glutes", "Control balance, 2s bottom pause."),
            ("Single-Leg Glute Bridges", "Hamstrings / Glutes", "Lock out hips fully at top."),
            ("Reverse Lunges", "Legs / Balance", "Alternate smoothly with upright posture."),
            ("Single-Leg Calf Raises", "Calves", "Use stairs for full ankle flexion."),
        ],
        "conditioning": [
            ("Mountain Climbers", "Core / Cardio", "Keep hips level, drive knees briskly."),
            ("Hollow Body Hold", "Deep Core", "Press lower back firmly into floor."),
            ("Jump Squats / Squat Pulses", "Power / Endurance", "Soft quiet landings."),
        ],
    },
}

_PRESCRIPTION_BY_GOAL = {
    "fat_loss": {"sets": 3, "reps": "12-15", "rest_sec": 45, "rpe": "8", "summary": "High metabolic density with shorter rest intervals to maximize calorie burn while preserving lean tissue."},
    "muscle_gain": {"sets": 4, "reps": "8-12", "rest_sec": 75, "rpe": "8.5", "summary": "Optimal mechanical tension and hypertrophy volume with controlled eccentrics."},
    "strength": {"sets": 5, "reps": "4-6", "rest_sec": 150, "rpe": "8.5-9", "summary": "Heavy compound progression with extended rest for maximal neural recovery."},
    "endurance": {"sets": 3, "reps": "15-20", "rest_sec": 35, "rpe": "7.5", "summary": "Muscular stamina circuits with brisk pacing and aerobic conditioning finishers."},
}

_LEVEL_MODIFIER = {
    "beginner": {"sets_delta": -1, "exercises_per_day": 4, "tag": "Foundation"},
    "intermediate": {"sets_delta": 0, "exercises_per_day": 5, "tag": "Progressive"},
    "advanced": {"sets_delta": 1, "exercises_per_day": 6, "tag": "High Volume"},
}


def _split_template(days_per_week: int):
    if days_per_week <= 2:
        return [
            ("Day 1 — Full Body Strength A", ["legs", "push", "pull", "conditioning"]),
            ("Day 2 — Full Body Strength B", ["push", "pull", "legs", "conditioning"]),
        ]
    if days_per_week == 3:
        return [
            ("Day 1 — Push (Chest, Shoulders, Triceps)", ["push"]),
            ("Day 2 — Pull (Back, Rear Delts, Biceps)", ["pull"]),
            ("Day 3 — Legs & Core Conditioning", ["legs", "conditioning"]),
        ]
    if days_per_week == 4:
        return [
            ("Day 1 — Upper Body Power", ["push", "pull"]),
            ("Day 2 — Lower Body & Core", ["legs", "conditioning"]),
            ("Day 3 — Upper Hypertrophy", ["pull", "push"]),
            ("Day 4 — Lower & Metabolic Finisher", ["legs", "conditioning"]),
        ]
    if days_per_week == 5:
        return [
            ("Day 1 — Push Focus", ["push"]),
            ("Day 2 — Pull Focus", ["pull"]),
            ("Day 3 — Legs & Glutes", ["legs"]),
            ("Day 4 — Upper Body Mix", ["push", "pull"]),
            ("Day 5 — Athletic Conditioning & Lower", ["legs", "conditioning"]),
        ]
    return [
        ("Day 1 — Push A", ["push"]),
        ("Day 2 — Pull A", ["pull"]),
        ("Day 3 — Legs A", ["legs"]),
        ("Day 4 — Push B", ["push", "conditioning"]),
        ("Day 5 — Pull B", ["pull", "conditioning"]),
        ("Day 6 — Legs B & Core", ["legs", "conditioning"]),
    ]


def generate_workout_plan(
    goal: str = "muscle_gain",
    level: str = "intermediate",
    equipment: str = "full_gym",
    days_per_week: int = 4,
    focus: str = "",
) -> dict:
    goal_key = goal if goal in _PRESCRIPTION_BY_GOAL else "muscle_gain"
    level_key = level if level in _LEVEL_MODIFIER else "intermediate"
    equip_key = equipment if equipment in _EXERCISE_LIBRARY else "full_gym"
    days_clamped = max(2, min(6, int(days_per_week)))

    rx = _PRESCRIPTION_BY_GOAL[goal_key]
    lvl = _LEVEL_MODIFIER[level_key]
    lib = _EXERCISE_LIBRARY[equip_key]
    template = _split_template(days_clamped)

    days = []
    total_weekly_sets = 0

    for idx, (day_name, buckets) in enumerate(template):
        chosen = []
        pool = []
        for b in buckets:
            for item in lib[b]:
                pool.append((b, item))

        # Offset slice on repeated days so Day A/B feel varied
        offset = idx % 2
        ordered_pool = pool[offset:] + pool[:offset]
        selected = ordered_pool[: lvl["exercises_per_day"]]

        for ex_idx, (bucket, (ex_name, muscles, cue)) in enumerate(selected):
            base_sets = max(2, rx["sets"] + lvl["sets_delta"])
            if bucket == "conditioning":
                reps = "40s work / 20s rest" if goal_key in ("fat_loss", "endurance") else "12-15"
                sets = max(2, base_sets - 1)
            elif goal_key == "strength" and ex_idx == 0:
                sets = base_sets
                reps = "4-5"
            else:
                sets = base_sets
                reps = rx["reps"]

            total_weekly_sets += sets
            chosen.append(
                {
                    "name": ex_name,
                    "muscle_group": muscles,
                    "sets": sets,
                    "reps": reps,
                    "rest_sec": rx["rest_sec"],
                    "rpe": rx["rpe"],
                    "notes": cue,
                }
            )

        est_minutes = sum(e["sets"] * (2 if e["rest_sec"] < 90 else 3) for e in chosen) + 8
        days.append(
            {
                "day": idx + 1,
                "name": day_name,
                "estimated_minutes": est_minutes,
                "exercises": chosen,
            }
        )

    goal_label = goal_key.replace("_", " ").title()
    equip_label = equip_key.replace("_", " ").title()
    title = f"{days_clamped}-Day {goal_label} ({equip_label})"
    if focus.strip():
        title = f"{title} — {focus.strip()}"

    return {
        "title": title,
        "goal": goal_key,
        "level": level_key,
        "equipment": equip_key,
        "days_per_week": days_clamped,
        "split_badge": f"{lvl['tag']} • {goal_label}",
        "overview": rx["summary"],
        "weekly_sets": total_weekly_sets,
        "progression_rule": "Add 2.5 kg (or 1-2 reps) once all prescribed sets hit the top of the rep range with RPE <= 8.5.",
        "days": days,
    }


_MEAL_TEMPLATES = {
    "balanced": {
        "breakfast": [
            ("Greek Yogurt Berry & Oat Parfait", ["170g Greek yogurt", "60g rolled oats", "80g mixed berries", "15g chia seeds", "1 tbsp honey"], 10),
            ("Spinach Egg Scramble & Whole-Grain Toast", ["3 whole eggs + 2 egg whites", "2 slices sourdough toast", "60g baby spinach", "1/2 avocado"], 12),
            ("Protein Banana Pancakes", ["1 scoop whey/plant protein", "1 ripe banana", "50g oat flour", "2 eggs", "blueberries"], 15),
        ],
        "lunch": [
            ("Grilled Chicken Quinoa Power Bowl", ["170g chicken breast", "150g cooked quinoa", "100g roasted sweet potato", "mixed greens & olive oil"], 18),
            ("Mediterranean Salmon & Brown Rice", ["160g baked salmon", "150g brown rice", "cucumber-tomato salad", "lemon tahini dressing"], 20),
            ("Lean Turkey & Avocado Wrap", ["160g sliced turkey breast", "1 whole-wheat wrap", "1/2 avocado", "romaine & hummus", "side apple"], 10),
        ],
        "dinner": [
            ("Herb-Seared Sirloin & Roasted Potatoes", ["170g lean sirloin", "200g baby potatoes", "150g steamed broccoli", "1 tsp olive oil"], 22),
            ("Teriyaki Cod with Jasmine Rice", ["180g cod fillet", "160g jasmine rice", "150g stir-fried bok choy & snap peas", "sesame seeds"], 20),
            ("Chicken Fajita Skillet & Black Beans", ["170g chicken strips", "bell peppers & onions", "100g black beans", "120g cilantro rice"], 20),
        ],
        "snack": [
            ("Whey Shake & Almonds", ["1 scoop protein powder", "250ml milk/almond milk", "20g roasted almonds", "1 banana"], 3),
            ("Cottage Cheese & Pineapple Bowl", ["200g low-fat cottage cheese", "100g pineapple chunks", "15g pumpkin seeds"], 4),
            ("Rice Cakes with Peanut Butter", ["3 brown rice cakes", "2 tbsp natural peanut butter", "sliced strawberries"], 5),
        ],
    },
    "high_protein": {
        "breakfast": [
            ("Egg White & Turkey Sausage Omelet", ["5 egg whites + 1 whole egg", "80g lean turkey sausage", "2 slices Ezekiel toast", "salsa"], 12),
            ("Overnight Pro-Oats Bowl", ["60g oats", "1.5 scoops whey isolate", "150g fat-free Greek yogurt", "100g blueberries"], 5),
            ("Smoked Salmon & Cottage Cheese Bagel", ["1 protein bagel", "100g smoked salmon", "100g cottage cheese", "capers & dill"], 8),
        ],
        "lunch": [
            ("Double-Chicken Burrito Bowl", ["210g grilled chicken", "120g jasmine rice", "80g black beans", "pico de gallo & light feta"], 15),
            ("Tuna & Chickpea Mediterranean Salad", ["2 cans light tuna in water", "100g chickpeas", "mixed greens", "1 tbsp olive oil + lemon"], 8),
            ("Lean Beef & Sweet Potato Mash", ["180g 93% lean ground beef", "200g mashed sweet potato", "green beans"], 18),
        ],
        "dinner": [
            ("Grilled Shrimp & Quinoa Pasta", ["220g shrimp", "140g protein pasta", "roasted zucchini", "marinara & parmesan"], 18),
            ("Balsamic Chicken & Asparagus", ["200g chicken breast", "180g roasted asparagus", "150g baby potatoes"], 20),
            ("Seared Mahi-Mahi & Edamame Rice", ["200g mahi-mahi", "120g steamed rice", "100g shelled edamame", "ginger soy glaze"], 20),
        ],
        "snack": [
            ("Casein / Greek Yogurt Protein Pudding", ["220g 0% Greek yogurt", "1 scoop protein powder", "10g dark chocolate chips"], 3),
            ("Beef Jerky & Edamame Pack", ["45g lean beef jerky", "100g salted edamame pods", "1 medium apple"], 2),
            ("Protein Smoothie Boost", ["1.5 scoops whey", "300ml skim/soy milk", "frozen berries", "spinach"], 4),
        ],
    },
    "vegetarian": {
        "breakfast": [
            ("High-Protein Paneer / Tofu Scramble", ["150g crumbled paneer or tofu", "2 slices multigrain toast", "bell peppers & turmeric"], 12),
            ("Greek Yogurt & Hemp Granola Bowl", ["200g Greek yogurt", "45g high-protein granola", "15g hemp hearts", "berries"], 5),
            ("Cottage Cheese Berry Pancakes", ["150g cottage cheese", "60g oats", "2 eggs", "cinnamon & maple drizzle"], 14),
        ],
        "lunch": [
            ("Chickpea & Halloumi Quinoa Salad", ["150g chickpeas", "75g grilled halloumi", "140g quinoa", "cucumber & lemon dressing"], 15),
            ("Lentil & Spinach Dal with Brown Rice", ["220g cooked red lentils", "spinach & tomatoes", "150g basmati/brown rice", "100g yogurt"], 20),
            ("Caprese & White Bean Panini", ["120g mozzarella", "100g cannellini beans", "tomatoes & basil", "2 slices sourdough"], 10),
        ],
        "dinner": [
            ("Crispy Tofu & Edamame Stir-Fry", ["200g extra-firm tofu", "100g edamame", "150g jasmine rice", "broccoli & peanut-soy sauce"], 20),
            ("Black Bean & Cheese Enchilada Bowl", ["180g black beans", "120g brown rice", "40g cheddar", "roasted corn & guacamole"], 18),
            ("Ricotta & Spinach Stuffed Shells", ["180g protein pasta shells", "150g part-skim ricotta", "marinara & side salad"], 25),
        ],
        "snack": [
            ("Roasted Chickpeas & Skyr", ["170g Skyr yogurt", "40g roasted crunchy chickpeas", "1 pear"], 3),
            ("Whey / Plant Shake & Walnuts", ["1 scoop protein", "250ml milk", "20g walnuts"], 3),
            ("Hummus & Veggie Protein Box", ["100g hummus", "2 boiled eggs", "carrot & cucumber sticks"], 5),
        ],
    },
    "vegan": {
        "breakfast": [
            ("Tofu & Black Bean Breakfast Burrito", ["180g spiced tofu scramble", "80g black beans", "1 whole-wheat tortilla", "avocado & salsa"], 12),
            ("Pea-Protein Overnight Oats", ["65g oats", "1.5 scoops vegan protein", "300ml soy milk", "1 tbsp almond butter", "berries"], 5),
            ("Chia & Hemp Smoothie Bowl", ["1 scoop plant protein", "1 banana", "250ml soy milk", "20g hemp seeds", "granola"], 6),
        ],
        "lunch": [
            ("Tempeh & Peanut Quinoa Bowl", ["160g seared tempeh", "150g quinoa", "steamed broccoli", "1 tbsp peanut-lime sauce"], 18),
            ("Mediterranean Lentil & Tahini Salad", ["200g brown lentils", "mixed greens", "cherry tomatoes", "1.5 tbsp tahini lemon dressing"], 10),
            ("Chickpea 'Tuna' Smash Sandwich", ["180g mashed chickpeas", "2 tbsp tahini/vegan mayo", "2 slices seeded bread", "arugula"], 10),
        ],
        "dinner": [
            ("Seitan & Broccoli Garlic Stir-Fry", ["180g seitan strips", "160g jasmine rice", "200g broccoli & carrots", "tamari ginger glaze"], 18),
            ("Red Lentil Bolognese Pasta", ["130g lentil pasta", "120g soy curls/lentils", "crushed tomatoes", "nutritional yeast"], 20),
            ("Coconut Chickpea & Spinach Curry", ["200g chickpeas", "150g basmati rice", "light coconut milk", "spinach & spices"], 22),
        ],
        "snack": [
            ("Edamame & Roasted Pumpkin Seeds", ["140g shelled edamame", "25g pepitas", "1 orange"], 4),
            ("Soy Protein Shake & Banana", ["1.5 scoops soy/pea protein", "300ml soy milk", "1 banana"], 3),
            ("Almond Butter Apple Slices", ["1 large apple", "2 tbsp almond butter", "10g hemp seeds"], 4),
        ],
    },
    "keto": {
        "breakfast": [
            ("Avocado Bacon & Cheese Omelet", ["3 whole eggs", "30g cheddar cheese", "2 strips turkey/pork bacon", "1/2 avocado", "spinach"], 10),
            ("Smoked Salmon & Cream Cheese Roll-Ups", ["140g smoked salmon", "60g cream cheese", "cucumber ribbons", "10g macadamias"], 6),
            ("Chia Coconut Keto Pudding", ["35g chia seeds", "200ml coconut milk", "1 scoop low-carb whey", "pecans"], 5),
        ],
        "lunch": [
            ("Cobb Salad with Grilled Chicken", ["180g chicken thigh", "2 boiled eggs", "1/2 avocado", "30g blue cheese", "olive oil vinaigrette"], 12),
            ("Bunless Cheeseburger & Zucchini Fries", ["180g grass-fed beef patty", "40g cheddar", "roasted zucchini", "garlic aioli"], 16),
            ("Pesto Chicken Zoodle Bowl", ["180g chicken breast", "200g zucchini noodles", "2 tbsp basil pesto", "pine nuts"], 15),
        ],
        "dinner": [
            ("Garlic Butter Salmon & Asparagus", ["190g salmon fillet", "180g asparagus", "1 tbsp butter", "cauliflower mash"], 18),
            ("Ribeye Steak & Creamy Spinach", ["190g steak", "180g creamed spinach", "garlic mushrooms"], 20),
            ("Baked Chicken Thighs & Broccoli Gratin", ["200g chicken thighs", "180g broccoli", "40g mozzarella", "olive oil"], 22),
        ],
        "snack": [
            ("Macadamia Nuts & String Cheese", ["30g macadamia nuts", "2 mozzarella sticks", "celery"], 2),
            ("Keto Chocolate Avocado Mousse", ["1/2 avocado", "1 scoop chocolate isolate", "1 tbsp cocoa", "almond milk"], 5),
            ("Olives & Pepperoni Crisps", ["50g green olives", "40g turkey pepperoni", "30g cheddar cubes"], 3),
        ],
    },
}


def generate_diet_plan(
    weight_kg: float = 75.0,
    height_cm: float = 175.0,
    age: int = 28,
    sex: str = "male",
    activity_level: str = "moderate",
    goal: str = "muscle_gain",
    diet_type: str = "balanced",
    variation: int = 0,
) -> dict:
    # Mifflin-St Jeor BMR
    s = 5 if sex.lower() == "male" else -161
    bmr = (10 * weight_kg) + (6.25 * height_cm) - (5 * age) + s

    multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "athlete": 1.9,
    }
    tdee = bmr * multipliers.get(activity_level, 1.55)

    adjustments = {
        "fat_loss": -450,
        "maintain": 0,
        "muscle_gain": 300,
        "strength": 250,
        "endurance": 150,
    }
    target_calories = int(max(1300, round((tdee + adjustments.get(goal, 0)) / 10) * 10))

    diet_key = diet_type if diet_type in _MEAL_TEMPLATES else "balanced"

    # Macro distribution
    if diet_key == "keto":
        protein_g = int(round(weight_kg * 1.9))
        carbs_g = 35
        fats_g = max(45, int(round((target_calories - protein_g * 4 - carbs_g * 4) / 9)))
    elif diet_key == "high_protein":
        protein_g = int(round(weight_kg * 2.2))
        fats_g = max(45, int(round((target_calories * 0.25) / 9)))
        carbs_g = max(60, int(round((target_calories - protein_g * 4 - fats_g * 9) / 4)))
    else:
        protein_g = int(round(weight_kg * (2.0 if goal in ("fat_loss", "muscle_gain") else 1.7)))
        fats_g = max(45, int(round((target_calories * 0.27) / 9)))
        carbs_g = max(70, int(round((target_calories - protein_g * 4 - fats_g * 9) / 4)))

    actual_calories = protein_g * 4 + carbs_g * 4 + fats_g * 9
    total_kcal = max(1, actual_calories)
    macro_pct = {
        "protein_pct": round((protein_g * 4 / total_kcal) * 100),
        "carbs_pct": round((carbs_g * 4 / total_kcal) * 100),
        "fats_pct": round((fats_g * 9 / total_kcal) * 100),
    }

    meal_splits = [
        ("Breakfast", 0.26, "breakfast"),
        ("Lunch", 0.32, "lunch"),
        ("Dinner", 0.30, "dinner"),
        ("Snack / Post-Workout", 0.12, "snack"),
    ]

    templates = _MEAL_TEMPLATES[diet_key]
    meals = []
    for idx, (slot_name, ratio, key) in enumerate(meal_splits):
        options = templates[key]
        pick = options[(variation + idx) % len(options)]
        name, ingredients, prep_min = pick
        meals.append(
            {
                "slot": slot_name,
                "name": name,
                "calories": int(round(actual_calories * ratio)),
                "protein_g": int(round(protein_g * ratio)),
                "carbs_g": int(round(carbs_g * ratio)),
                "fats_g": int(round(fats_g * ratio)),
                "prep_min": prep_min,
                "ingredients": ingredients,
            }
        )

    goal_label = goal.replace("_", " ").title()
    diet_label = diet_key.replace("_", " ").title()

    return {
        "title": f"{actual_calories} kcal {diet_label} ({goal_label})",
        "goal": goal,
        "diet_type": diet_key,
        "bmr": int(round(bmr)),
        "tdee": int(round(tdee)),
        "targets": {
            "calories": actual_calories,
            "protein_g": protein_g,
            "carbs_g": carbs_g,
            "fats_g": fats_g,
            "fiber_g": 22 if diet_key == "keto" else int(round(actual_calories / 1000 * 14)),
            "water_liters": round(max(2.2, weight_kg * 0.038), 1),
            **macro_pct,
        },
        "meals": meals,
    }
