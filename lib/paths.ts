export const paths = {
  freedom: {
    name: 'Freedom', number: '01', accent: '#D5FF3F', title: 'Own your time.',
    description: 'Discover how small, consistent investments could create more freedom later in life.',
    goalLabel: 'Portfolio', initial: 1000, monthly: 200, target: 20,
  },
  home: {
    name: 'Home', number: '02', accent: '#B69CFF', title: 'Make it yours.',
    description: 'Explore how everyday savings could bring you closer to a place of your own.',
    goalLabel: 'Down payment', initial: 3000, monthly: 500, target: 25000,
  },
  explorer: {
    name: 'Explorer', number: '03', accent: '#FF7849', title: 'Go further.',
    description: 'Turn your dream adventure into an achievable savings goal.',
    goalLabel: 'Travel fund', initial: 500, monthly: 200, target: 3000,
  },
} as const;

export type Path = keyof typeof paths;
