export type category = {
    id: number
    name: string
    services: string[]
}


export const sampleCategories: category[] = [
  {
    id: 1,
    name: "Web Development",
    services: []
  },
  {
    id: 2,
    name: "Mobile Development", 
    services: []
  },
  {
    id: 3,
    name: "Data Science",
    services: []
  },
  {
    id: 4,
    name: "Machine Learning",
    services: []
  },
  {
    id: 5,
    name: "UI/UX Design",
    services: []
  }
];

export const categoryWithServices: category[] = [
  {
    id: 1,
    name: "Web Development",
    services: ["Frontend Development", "Backend Development", "Full Stack Development"]
  },
  {
    id: 2,
    name: "Mobile Development",
    services: ["iOS Development", "Android Development", "React Native"]
  },
  {
    id: 3,
    name: "Data Science", 
    services: ["Data Analysis", "Data Visualization", "Statistical Modeling"]
  }
];