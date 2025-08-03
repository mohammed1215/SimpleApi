console.log("--- Starting Isolation Test ---")

let myObject = {}
console.log("Initial myObject:", myObject)
console.log("Prototype of myObject:", Object.getPrototypeOf(myObject))

try {
  myObject.testProp = "Hello"
  console.log("Assignment to testProp attempted successfully (no error).")
} catch (e) {
  console.error("Error during assignment to testProp:", e.message)
}

console.log("myObject.testProp AFTER assignment:", myObject.testProp)
console.log("myObject AFTER assignment:", myObject)

console.log("--- Isolation Test Complete ---")
