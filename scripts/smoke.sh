#!/bin/bash
# E2E smoke test of the whole platform through real HTTP calls.
set -u
BASE=${BASE:-http://127.0.0.1:3000}
JAR=$(mktemp)
JAR2=$(mktemp)
rm -f "$JAR" "$JAR2"
pass=0; fail=0
check() { # name expected actual_contains
  if echo "$3" | grep -q "$2"; then pass=$((pass+1)); echo "PASS: $1";
  else fail=$((fail+1)); echo "FAIL: $1 — got: $(echo "$3" | head -c 200)"; fi
}

R=$(curl -s -c "$JAR" -X POST $BASE/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Rajeev Raj","email":"rajeev@test.dev","password":"password123"}')
check "register" '"ok":true' "$R"

R=$(curl -s -b "$JAR" -X POST $BASE/api/onboarding -H 'Content-Type: application/json' -d '{"currentRole":"Software Developer","targetRole":"Backend Engineer","experienceYears":3,"technologies":["Java","SQL"],"targetSkills":["Spring Boot","Docker"],"githubUsername":"rajeevraj","weeklyHours":10,"preferredDays":["Mon","Tue","Wed"],"studyTime":"8 PM - 10 PM"}')
check "onboarding" '"ok":true' "$R"

R=$(curl -s -b "$JAR" $BASE/dashboard)
check "dashboard renders" "Backend Engineer" "$R"
check "dashboard journey stat" "topics done" "$R"

R=$(curl -s -b "$JAR" $BASE/journey)
check "journey page renders phases" "Language Fundamentals" "$R"

# grab a phase/topic id via a task: use API instead — complete first topic through the API by reading journey from Mongo is hard here; instead test task flow
R=$(curl -s -b "$JAR" -X POST $BASE/api/tasks -H 'Content-Type: application/json' -d '{"title":"Read Spring Boot docs","priority":"HIGH","skill":"Spring Boot"}')
check "task create" '"ok":true' "$R"
TASK_ID=$(echo "$R" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')

R=$(curl -s -b "$JAR" -X PATCH $BASE/api/tasks/$TASK_ID -H 'Content-Type: application/json' -d '{"addProof":{"type":"GITHUB_PR","url":"https://github.com/x/y/pull/1"}}')
check "task add proof" '"ok":true' "$R"

R=$(curl -s -b "$JAR" -X PATCH $BASE/api/tasks/$TASK_ID -H 'Content-Type: application/json' -d '{"status":"DONE"}')
check "task complete" '"ok":true' "$R"

R=$(curl -s -b "$JAR" -X POST $BASE/api/checkins -H 'Content-Type: application/json' -d '{"workedOn":"Spring Boot REST APIs","minutes":90,"learned":"Controllers and DI","tomorrow":"Build endpoints","shared":true}')
check "checkin" '"ok":true' "$R"

R=$(curl -s -b "$JAR" -X POST $BASE/api/checkins -H 'Content-Type: application/json' -d '{"workedOn":"again","minutes":10}')
check "checkin duplicate rejected" "already checked in" "$R"

R=$(curl -s -b "$JAR" -X POST $BASE/api/workspace -H 'Content-Type: application/json' -d '{"name":"DevSwitch Squad","description":"Learning together"}')
check "workspace create" '"inviteCode"' "$R"
CODE=$(echo "$R" | sed -n 's/.*"inviteCode":"\([^"]*\)".*/\1/p')

R=$(curl -s -b "$JAR" -X POST $BASE/api/discussions -H 'Content-Type: application/json' -d '{"category":"QUESTION","title":"How does HashMap resize work?","body":"Explain with `code` please:\n\n```java\nMap<String,Integer> m = new HashMap<>();\n```","tags":["java"]}')
check "discussion create" '"id"' "$R"
DISC_ID=$(echo "$R" | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')

# Second user joins and replies
R=$(curl -s -c "$JAR2" -X POST $BASE/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Ankit Kumar","email":"ankit@test.dev","password":"password123"}')
check "register user2" '"ok":true' "$R"
R=$(curl -s -b "$JAR2" -X POST $BASE/api/onboarding -H 'Content-Type: application/json' -d '{"currentRole":"Sysadmin","targetRole":"DevOps Engineer","technologies":["Linux"],"targetSkills":["Kubernetes"],"weeklyHours":8}')
check "onboarding user2" '"ok":true' "$R"
R=$(curl -s -b "$JAR2" -X POST $BASE/api/workspace/join -H 'Content-Type: application/json' -d "{\"inviteCode\":\"$CODE\"}")
check "user2 joins workspace" '"ok":true' "$R"
R=$(curl -s -b "$JAR2" -X PATCH $BASE/api/discussions/$DISC_ID -H 'Content-Type: application/json' -d '{"reply":"It doubles capacity and rehashes when load factor > 0.75"}')
check "user2 reply" '"ok":true' "$R"

# author accepts answer
R=$(curl -s -b "$JAR" $BASE/discussions/$DISC_ID)
check "discussion page renders" "HashMap resize" "$R"
REPLY_ID=$(echo "$R" | grep -oE 'markAnswerReplyId[^"]*' | head -1)

R=$(curl -s -b "$JAR2" -X POST $BASE/api/resources -H 'Content-Type: application/json' -d '{"title":"Kubernetes networking guide","url":"https://kubernetes.io/docs/concepts/services-networking/","category":"DOCS","technologies":["k8s"],"difficulty":"INTERMEDIATE"}')
check "resource share" '"ok":true' "$R"

R=$(curl -s -b "$JAR" $BASE/resources)
check "resources page renders" "Kubernetes networking guide" "$R"

R=$(curl -s -b "$JAR" $BASE/workspace)
check "workspace page members" "Ankit Kumar" "$R"

R=$(curl -s -b "$JAR" $BASE/dashboard)
check "activity feed shows checkin" "checked in" "$R"
check "group pulse" "active today" "$R"

R=$(curl -s -b "$JAR" $BASE/checkin)
check "checkin page shows done state" "Checked in today" "$R"

# unauthenticated access is blocked
R=$(curl -s -o /dev/null -w "%{http_code}" $BASE/dashboard)
check "auth redirect for anonymous" "307" "$R"
R=$(curl -s -X POST $BASE/api/tasks -H 'Content-Type: application/json' -d '{"title":"x"}' -o /dev/null -w "%{http_code}")
check "api blocked for anonymous" "401" "$R"

echo "----------------------------------------"
echo "PASSED: $pass  FAILED: $fail"
