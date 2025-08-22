// Virtue Challenge 2025 API Interaction Script
// This script allows users to interact with the virtue challenge API

class VirtueChallenge {
  constructor(userId, token) {
    this.userId = userId;
    this.token = token;
    this.baseUrl = "https://sangat.sos.org/DesktopModules/SOS_Innergy/programs/aug-sep-2025/challenge-progress.asmx/UpdateUserActivity";
    this.challengeId = "virtue-challenge-2025";
    
    this.headers = {
      accept: "application/json, text/plain, */*",
      "content-type": "application/json",
      "x-innergy-app-key": "InnergyAppKey",
      Referer: `https://sangat.sos.org/DesktopModules/SOS_Innergy/programs/aug-sep-2025/challenge-progress.aspx?token=${token}`,
    };
  }

  // Generate activity ID based on week and task number
  generateActivityId(week, day, task) {
    return `${this.challengeId}-${week}-${day}-${task}`;
  }

  // Make a request to update user activity
  async updateActivity(activityId, isCompleted = false) {
    const body = JSON.stringify({
      userId: this.userId,
      challengeId: this.challengeId,
      activityId: activityId,
      isCompleted: isCompleted
    });

    try {
      const response = await fetch(this.baseUrl, {
        headers: this.headers,
        body: body,
        method: "POST",
      });

      const result = await response.json();
      console.log(`Activity ${activityId} - Completed: ${isCompleted} - Status:`, result);
      return result;
    } catch (error) {
      console.error(`Error updating activity ${activityId}:`, error);
      return null;
    }
  }

  // Mark activity as incomplete (isCompleted: false)
  async markIncomplete(week, day, task) {
    const activityId = this.generateActivityId(week, day, task);
    return await this.updateActivity(activityId, false);
  }

  // Mark activity as complete (isCompleted: true)
  async markComplete(week, day, task) {
    const activityId = this.generateActivityId(week, day, task);
    return await this.updateActivity(activityId, true);
  }

  // Complete all activities for a specific week
  async completeWeek(week, tasksPerWeek = 7) {
    console.log(`Completing all activities for Week ${week}...`);
    
    for (let day = 1; day <= 7; day++) {
      for (let task = 1; task <= tasksPerWeek; task++) {
        await this.markComplete(week, day, task);
        // Small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    console.log(`Week ${week} completed!`);
  }

  // Complete the entire 5-week challenge
  async completeAllWeeks(weeksCount = 5, tasksPerWeek = 7) {
    console.log(`Starting to complete all ${weeksCount} weeks of the challenge...`);
    
    for (let week = 1; week <= weeksCount; week++) {
      await this.completeWeek(week, tasksPerWeek);
      // Longer delay between weeks
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log("🎉 Entire 5-week challenge completed!");
  }

  // Get next activity ID (increment logic)
  getNextActivityId(currentActivityId) {
    const parts = currentActivityId.split('-');
    const lastNumber = parseInt(parts[parts.length - 1]);
    parts[parts.length - 1] = (lastNumber + 1).toString();
    return parts.join('-');
  }

  // Complete activities sequentially with custom starting point
  async completeSequentialActivities(startWeek, startDay, startTask, count) {
    console.log(`Completing ${count} activities starting from Week ${startWeek}, Day ${startDay}, Task ${startTask}...`);
    
    let week = startWeek;
    let day = startDay;
    let task = startTask;
    
    for (let i = 0; i < count; i++) {
      await this.markComplete(week, day, task);
      
      task++;
      if (task > 7) { // Assuming max 7 tasks per day
        task = 1;
        day++;
        if (day > 7) { // Assuming max 7 days per week
          day = 1;
          week++;
        }
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`Completed ${count} sequential activities!`);
  }
}

// Usage Examples:
// Initialize with your user ID and token
const challenge = new VirtueChallenge(
  "39887", 
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzb3NfdXNlcl9pZCI6IjM5ODg3IiwiaWF0IjoxNzU1Nzc4Njk0LCJleHAiOjE3NTU3Nzg4MTR9.y7IE6hyo0tZJCIGWggzvnPboJlCAIpBBGygLiovHVPU"
);

// Example usage functions (uncomment to use):

// 1. Mark a single activity as incomplete
// challenge.markIncomplete(1, 1, 1);

// 2. Mark a single activity as complete
// challenge.markComplete(1, 1, 2);

// 3. Complete an entire week
// challenge.completeWeek(1);

// 4. Complete all 5 weeks
// challenge.completeAllWeeks();

// 5. Complete specific number of activities sequentially
// challenge.completeSequentialActivities(1, 1, 1, 10);

// Interactive CLI function
async function runInteractiveMode() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

  console.log("🌟 Virtue Challenge 2025 Interactive Mode 🌟");
  console.log("Available options:");
  console.log("1. Mark activity incomplete");
  console.log("2. Mark activity complete");
  console.log("3. Complete entire week");
  console.log("4. Complete all 5 weeks");
  console.log("5. Complete sequential activities");
  console.log("6. Exit");

  while (true) {
    const choice = await question("\nSelect an option (1-6): ");

    switch (choice) {
      case '1':
        const week1 = await question("Enter week number: ");
        const day1 = await question("Enter day number: ");
        const task1 = await question("Enter task number: ");
        await challenge.markIncomplete(parseInt(week1), parseInt(day1), parseInt(task1));
        break;

      case '2':
        const week2 = await question("Enter week number: ");
        const day2 = await question("Enter day number: ");
        const task2 = await question("Enter task number: ");
        await challenge.markComplete(parseInt(week2), parseInt(day2), parseInt(task2));
        break;

      case '3':
        const week3 = await question("Enter week number to complete: ");
        await challenge.completeWeek(parseInt(week3));
        break;

      case '4':
        const confirm = await question("Complete all 5 weeks? This will make many requests. (y/n): ");
        if (confirm.toLowerCase() === 'y') {
          await challenge.completeAllWeeks();
        }
        break;

      case '5':
        const startWeek = await question("Starting week: ");
        const startDay = await question("Starting day: ");
        const startTask = await question("Starting task: ");
        const count = await question("How many activities to complete: ");
        await challenge.completeSequentialActivities(
          parseInt(startWeek), 
          parseInt(startDay), 
          parseInt(startTask), 
          parseInt(count)
        );
        break;

      case '6':
        console.log("Goodbye! 🙏");
        rl.close();
        return;

      default:
        console.log("Invalid option. Please try again.");
    }
  }
}

// Simple fucking loop to complete all challenges
async function completeAllChallenges() {
  const baseUrl = "https://sangat.sos.org/DesktopModules/SOS_Innergy/programs/aug-sep-2025/challenge-progress.asmx/UpdateUserActivity";
  const headers = {
    "accept": "application/json, text/plain, */*",
    "content-type": "application/json",
    "x-innergy-app-key": "InnergyAppKey",
    "Referer": "https://sangat.sos.org/DesktopModules/SOS_Innergy/programs/aug-sep-2025/challenge-progress.aspx?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzb3NfdXNlcl9pZCI6IjM5ODg3IiwiaWF0IjoxNzU1Nzc4Njk0LCJleHAiOjE3NTU3Nzg4MTR9.y7IE6hyo0tZJCIGWggzvnPboJlCAIpBBGygLiovHVPU"
  };

  // Loop through weeks 1-5
  for (let week = 1; week <= 5; week++) {
    // Loop through days 1-7  
    for (let day = 1; day <= 7; day++) {
      // Loop through tasks 1-10 (adjust as needed)
      for (let task = 1; task <= 10; task++) {
        const activityId = `virtue-challenge-2025-${week}-${day}-${task}`;
        const body = `{"userId":"39887","challengeId":"virtue-challenge-2025","activityId":"${activityId}","isCompleted":true}`;
        
        try {
          const response = await fetch(baseUrl, {
            headers: headers,
            body: body,
            method: "POST"
          });
          
          const result = await response.text();
          console.log(`✅ Completed: ${activityId} - Response: ${result}`);
          
          // Small delay to not overwhelm server
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`❌ Error with ${activityId}:`, error);
        }
      }
    }
  }
  
  console.log("🎉 All challenges completed!");
}

// Simple loop for just week 1 tasks 1-10
async function completeWeek1() {
  const baseUrl = "https://sangat.sos.org/DesktopModules/SOS_Innergy/programs/aug-sep-2025/challenge-progress.asmx/UpdateUserActivity";
  const headers = {
    "accept": "application/json, text/plain, */*",
    "content-type": "application/json",
    "x-innergy-app-key": "InnergyAppKey",
    "Referer": "https://sangat.sos.org/DesktopModules/SOS_Innergy/programs/aug-sep-2025/challenge-progress.aspx?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzb3NfdXNlcl9pZCI6IjM5ODg3IiwiaWF0IjoxNzU1Nzc4Njk0LCJleHAiOjE3NTU3Nzg4MTR9.y7IE6hyo0tZJCIGWggzvnPboJlCAIpBBGygLiovHVPU"
  };

  // Week 1, Day 1, Tasks 1-10
  for (let task = 1; task <= 10; task++) {
    const activityId = `virtue-challenge-2025-1-1-${task}`;
    const body = `{"userId":"39887","challengeId":"virtue-challenge-2025","activityId":"${activityId}","isCompleted":true}`;
    
    try {
      const response = await fetch(baseUrl, {
        headers: headers,
        body: body,
        method: "POST"
      });
      
      const result = await response.text();
      console.log(`✅ Completed: ${activityId}`);
      
      // Small delay 
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`❌ Error with ${activityId}:`, error);
    }
  }
}

// Run the functions (uncomment which one you want)
// completeWeek1(); // Just week 1, day 1, tasks 1-10
completeAllChallenges(); // All 5 weeks

// Uncomment to run interactive mode
// runInteractiveMode();
