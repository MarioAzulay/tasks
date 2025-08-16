import React, { useState, useEffect } from 'react';
import {
  Modal,
  Paper,
  Grid,
  Group,
  Stack,
  Text,
  Title,
  Progress,
  Badge,
  Card,
  Button,
  Tabs,
  RingProgress,
  SimpleGrid,
  ActionIcon,
  Tooltip,
  Alert,
} from '@mantine/core';
import {
  IconTarget,
  IconTrendingUp,
  IconCalendar,
  IconTrophy,
  IconFlame,
  IconClock,
  IconChartLine,
  IconSettings,
  IconPlus,
  IconBulb,
  IconStar,
  IconArrowUp,
  IconArrowDown,
} from '@tabler/icons-react';
import { useAppStore } from '../../store';
import { format, isToday, isThisWeek, startOfWeek, endOfWeek } from 'date-fns';
import type { DailyGoal, ProductivityMetrics, CompletionStreak } from '../../types';

interface ProgressDashboardProps {
  opened: boolean;
  onClose: () => void;
}

export function ProgressDashboard({ opened, onClose }: ProgressDashboardProps) {
  const {
    dailyGoals,
    goalProgress,
    productivityMetrics,
    completionStreaks,
    achievements,
    getTodaysMetrics,
    getWeeklyStats,
    getMonthlyStats,
    updateProductivityMetrics,
    checkAchievements,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<string>('overview');

  // Auto-update today's metrics when modal opens
  useEffect(() => {
    if (opened) {
      updateProductivityMetrics(new Date(), {});
      checkAchievements();
    }
  }, [opened, updateProductivityMetrics, checkAchievements]);

  const todaysMetrics = getTodaysMetrics();
  const weeklyStats = getWeeklyStats();
  const monthlyStats = getMonthlyStats();

  // Get current streak
  const currentStreak = completionStreaks.find(s => s.isActive)?.length || 0;
  const allTimeStreak = Math.max(...completionStreaks.map(s => s.length), 0);

  // Today's goals progress
  const todaysGoals = dailyGoals.filter(g => g.isActive);
  const todaysGoalProgress = goalProgress.filter(gp => 
    isToday(new Date(gp.date)) && 
    todaysGoals.some(g => g.id === gp.goalId)
  );

  const goalsCompleted = todaysGoalProgress.filter(gp => gp.completed).length;
  const goalCompletionRate = todaysGoals.length > 0 ? (goalsCompleted / todaysGoals.length) * 100 : 0;

  // Recent achievements
  const recentAchievements = achievements
    .filter(a => a.isUnlocked && a.unlockedAt)
    .sort((a, b) => new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime())
    .slice(0, 3);

  // Streak fire color based on length
  const getStreakColor = (streak: number) => {
    if (streak >= 30) return 'violet';
    if (streak >= 14) return 'grape';
    if (streak >= 7) return 'orange';
    if (streak >= 3) return 'red';
    return 'gray';
  };

  const OverviewTab = () => (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
      {/* Current Streak */}
      <Card withBorder padding="lg">
        <Group justify="space-between" align="flex-start">
          <div>
            <Text size="sm" c="dimmed" fw={500}>Current Streak</Text>
            <Group align="center" gap="xs">
              <IconFlame size={20} color={`var(--mantine-color-${getStreakColor(currentStreak)}-6)`} />
              <Text size="xl" fw={700}>{currentStreak}</Text>
              <Text size="sm" c="dimmed">days</Text>
            </Group>
            {currentStreak > 0 && (
              <Text size="xs" c="dimmed">
                Best: {allTimeStreak} days
              </Text>
            )}
          </div>
          <Badge color={getStreakColor(currentStreak)} variant="light">
            {currentStreak >= 7 ? 'On Fire!' : currentStreak >= 3 ? 'Building' : 'Starting'}
          </Badge>
        </Group>
      </Card>

      {/* Today's Progress */}
      <Card withBorder padding="lg">
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm" c="dimmed" fw={500}>Today's Progress</Text>
            <IconTarget size={16} />
          </Group>
          
          <RingProgress
            size={80}
            thickness={8}
            sections={[
              { value: goalCompletionRate, color: 'blue' },
            ]}
            label={
              <Text size="xs" ta="center" fw={700}>
                {Math.round(goalCompletionRate)}%
              </Text>
            }
          />
          
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="xs">Goals: {goalsCompleted}/{todaysGoals.length}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="xs">Tasks: {todaysMetrics?.tasksCompleted || 0}</Text>
            </Group>
            <Group justify="space-between">
              <Text size="xs">Hours: {Math.round((todaysMetrics?.hoursWorked || 0) * 10) / 10}</Text>
            </Group>
          </Stack>
        </Stack>
      </Card>

      {/* Weekly Stats */}
      <Card withBorder padding="lg">
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm" c="dimmed" fw={500}>This Week</Text>
            <IconChartLine size={16} />
          </Group>
          
          <Stack gap="xs">
            <Group justify="space-between">
              <Text size="sm">Tasks Completed</Text>
              <Group gap="xs">
                <Text fw={600}>{weeklyStats.tasksCompleted}</Text>
                <IconArrowUp size={12} color="green" />
              </Group>
            </Group>
            
            <Group justify="space-between">
              <Text size="sm">Hours Worked</Text>
              <Text fw={600}>{Math.round(weeklyStats.hoursWorked * 10) / 10}h</Text>
            </Group>
            
            <Group justify="space-between">
              <Text size="sm">Goals Achieved</Text>
              <Text fw={600}>{weeklyStats.goalsAchieved}</Text>
            </Group>
          </Stack>
        </Stack>
      </Card>

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <Card withBorder padding="lg" style={{ gridColumn: 'span 2' }}>
          <Stack gap="sm">
            <Group justify="space-between">
              <Text size="sm" c="dimmed" fw={500}>Recent Achievements</Text>
              <IconTrophy size={16} />
            </Group>
            
            <Stack gap="xs">
              {recentAchievements.map(achievement => (
                <Group key={achievement.id} justify="space-between" align="center">
                  <Group gap="sm">
                    <Text size="lg">{achievement.icon}</Text>
                    <div>
                      <Text size="sm" fw={500}>{achievement.name}</Text>
                      <Text size="xs" c="dimmed">{achievement.description}</Text>
                    </div>
                  </Group>
                  <Text size="xs" c="dimmed">
                    {format(new Date(achievement.unlockedAt!), 'MMM d')}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Stack>
        </Card>
      )}

      {/* Monthly Overview */}
      <Card withBorder padding="lg">
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm" c="dimmed" fw={500}>This Month</Text>
            <IconCalendar size={16} />
          </Group>
          
          <Group justify="space-between">
            <Text size="lg" fw={700}>{monthlyStats.tasksCompleted}</Text>
            <Text size="sm" c="dimmed">tasks completed</Text>
          </Group>
          
          <Progress
            value={(monthlyStats.tasksCompleted / Math.max(monthlyStats.tasksCompleted, 50)) * 100}
            size="sm"
            color="blue"
          />
          
          <Text size="xs" c="dimmed">
            {Math.round(monthlyStats.hoursWorked)} hours • {monthlyStats.goalsAchieved} goals achieved
          </Text>
        </Stack>
      </Card>
    </SimpleGrid>
  );

  const GoalsTab = () => (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={600}>Daily Goals</Text>
        <Button 
          leftSection={<IconPlus size={16} />} 
          size="sm"
          onClick={() => {
            // TODO: Open goal creation modal
            console.log('Open goal creation modal');
          }}
        >
          Add Goal
        </Button>
      </Group>

      {todaysGoals.length === 0 ? (
        <Alert icon={<IconBulb size={16} />} title="No goals set for today">
          <Text size="sm">
            Setting daily goals helps you stay focused and motivated. Start by adding your first goal!
          </Text>
        </Alert>
      ) : (
        <Stack gap="sm">
          {todaysGoals.map(goal => {
            const progress = todaysGoalProgress.find(gp => gp.goalId === goal.id);
            const achieved = progress?.achieved || 0;
            const percentage = (achieved / goal.targetValue) * 100;
            
            return (
              <Card key={goal.id} withBorder padding="md">
                <Stack gap="sm">
                  <Group justify="space-between">
                    <div>
                      <Text fw={500}>{goal.name}</Text>
                      {goal.description && (
                        <Text size="sm" c="dimmed">{goal.description}</Text>
                      )}
                    </div>
                    <Badge 
                      color={progress?.completed ? 'green' : percentage >= 50 ? 'orange' : 'gray'}
                      variant="light"
                    >
                      {progress?.completed ? 'Complete' : 'In Progress'}
                    </Badge>
                  </Group>
                  
                  <div>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">
                        {achieved} / {goal.targetValue} {goal.targetType}
                      </Text>
                      <Text size="sm" fw={500}>
                        {Math.round(percentage)}%
                      </Text>
                    </Group>
                    <Progress value={Math.min(percentage, 100)} color={progress?.completed ? 'green' : 'blue'} />
                  </div>
                </Stack>
              </Card>
            );
          })}
        </Stack>
      )}
    </Stack>
  );

  const StreaksTab = () => (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={600}>Completion Streaks</Text>
        <Group gap="sm">
          <IconFlame size={16} />
          <Text size="sm" c="dimmed">Consistency builds habits</Text>
        </Group>
      </Group>

      {/* Current Streak Details */}
      <Card withBorder padding="lg" bg="gradient(45deg, var(--mantine-color-blue-0), var(--mantine-color-indigo-0))">
        <Stack gap="md">
          <Group justify="space-between">
            <div>
              <Text size="sm" c="dimmed" fw={500}>Current Streak</Text>
              <Group align="center" gap="sm">
                <IconFlame size={24} color={`var(--mantine-color-${getStreakColor(currentStreak)}-6)`} />
                <Text size="2rem" fw={700}>{currentStreak}</Text>
                <Text size="lg" c="dimmed">days</Text>
              </Group>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <Text size="sm" c="dimmed">All-time best</Text>
              <Text size="lg" fw={600}>{allTimeStreak} days</Text>
            </div>
          </Group>
          
          {currentStreak > 0 && (
            <Progress 
              value={(currentStreak / Math.max(allTimeStreak, currentStreak)) * 100}
              color={getStreakColor(currentStreak)}
              size="lg"
            />
          )}
        </Stack>
      </Card>

      {/* Streak History */}
      <Text fw={500}>Streak History</Text>
      {completionStreaks.length === 0 ? (
        <Alert icon={<IconStar size={16} />} title="Start your first streak!">
          <Text size="sm">
            Complete tasks daily to build your streak. Even one task per day counts!
          </Text>
        </Alert>
      ) : (
        <Stack gap="sm">
          {completionStreaks
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 10)
            .map(streak => (
              <Card key={streak.id} withBorder padding="sm">
                <Group justify="space-between">
                  <Group gap="sm">
                    <IconFlame size={16} color={`var(--mantine-color-${getStreakColor(streak.length)}-6)`} />
                    <div>
                      <Text size="sm" fw={500}>{streak.length} days</Text>
                      <Text size="xs" c="dimmed">
                        {format(new Date(streak.startDate), 'MMM d, yyyy')}
                        {streak.endDate && ` - ${format(new Date(streak.endDate), 'MMM d, yyyy')}`}
                      </Text>
                    </div>
                  </Group>
                  
                  <Badge 
                    color={streak.isActive ? 'green' : 'gray'} 
                    variant="light"
                    size="sm"
                  >
                    {streak.isActive ? 'Active' : 'Ended'}
                  </Badge>
                </Group>
              </Card>
            ))}
        </Stack>
      )}
    </Stack>
  );

  const AchievementsTab = () => (
    <Stack gap="md">
      <Group justify="space-between">
        <Text fw={600}>Achievements</Text>
        <Group gap="sm">
          <IconTrophy size={16} />
          <Text size="sm" c="dimmed">
            {achievements.filter(a => a.isUnlocked).length} / {achievements.length} unlocked
          </Text>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        {achievements.map(achievement => (
          <Card 
            key={achievement.id} 
            withBorder 
            padding="md"
            opacity={achievement.isUnlocked ? 1 : 0.6}
            bg={achievement.isUnlocked ? undefined : 'gray.0'}
          >
            <Group gap="sm" align="flex-start">
              <Text size="xl" style={{ filter: achievement.isUnlocked ? 'none' : 'grayscale(1)' }}>
                {achievement.icon}
              </Text>
              
              <div style={{ flex: 1 }}>
                <Group justify="space-between" align="flex-start">
                  <div>
                    <Text fw={500} size="sm">{achievement.name}</Text>
                    <Text size="xs" c="dimmed">{achievement.description}</Text>
                  </div>
                  
                  {achievement.isUnlocked ? (
                    <Badge color="green" variant="light" size="xs">
                      Unlocked
                    </Badge>
                  ) : (
                    <Badge color="gray" variant="light" size="xs">
                      Locked
                    </Badge>
                  )}
                </Group>
                
                <Text size="xs" c="dimmed" mt="xs">
                  {achievement.condition.type === 'streak' && `Complete ${achievement.condition.value} days in a row`}
                  {achievement.condition.type === 'total_tasks' && `Complete ${achievement.condition.value} total tasks`}
                  {achievement.condition.type === 'total_hours' && `Log ${achievement.condition.value} total hours`}
                  {achievement.condition.type === 'consecutive_goals' && `Achieve goals for ${achievement.condition.value} consecutive days`}
                </Text>
                
                {achievement.isUnlocked && achievement.unlockedAt && (
                  <Text size="xs" c="dimmed" mt="xs">
                    Unlocked {format(new Date(achievement.unlockedAt), 'MMM d, yyyy')}
                  </Text>
                )}
              </div>
            </Group>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <IconTrendingUp size={20} />
          <Title order={3}>Progress Dashboard</Title>
        </Group>
      }
      size="xl"
      padding="lg"
    >
      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'overview')}>
        <Tabs.List>
          <Tabs.Tab value="overview" leftSection={<IconChartLine size={16} />}>
            Overview
          </Tabs.Tab>
          <Tabs.Tab value="goals" leftSection={<IconTarget size={16} />}>
            Goals
          </Tabs.Tab>
          <Tabs.Tab value="streaks" leftSection={<IconFlame size={16} />}>
            Streaks
          </Tabs.Tab>
          <Tabs.Tab value="achievements" leftSection={<IconTrophy size={16} />}>
            Achievements
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="overview" pt="lg">
          <OverviewTab />
        </Tabs.Panel>

        <Tabs.Panel value="goals" pt="lg">
          <GoalsTab />
        </Tabs.Panel>

        <Tabs.Panel value="streaks" pt="lg">
          <StreaksTab />
        </Tabs.Panel>

        <Tabs.Panel value="achievements" pt="lg">
          <AchievementsTab />
        </Tabs.Panel>
      </Tabs>
    </Modal>
  );
}
