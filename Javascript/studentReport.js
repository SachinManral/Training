const students = [
  { name: "Alice", score: 85 },
  { name: "Bob", score: 38 },
  { name: "Charlie", score: 72 },
  { name: "David", score: 45 },
  { name: "Emma", score: 32 }
];

const passMark = 40;

// 1. map(): get each student's name, score, and passing status
const studentStatus = students.map(student => ({
  name: student.name,
  score: student.score,
  status: student.score >= passMark ? "Passed" : "Failed"
}));

// 2. filter(): count / get passing students
const passedStudents = students.filter(student => student.score >= passMark);

// 3. reduce(): calculate total score and class average
const totalMarks = students.reduce((sum, student) => sum + student.score, 0);
const classAverage = (totalMarks / students.length).toFixed(2);

// Display results
console.log("Student Marks Report:\n");
studentStatus.forEach(student => {
  console.log(`${student.name}: ${student.score} marks (${student.status})`);
});

console.log(`\nTotal Passed: ${passedStudents.length} out of ${students.length}`);
console.log(`Class Average: ${classAverage}`);
