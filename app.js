const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const app = express()
app.use(express.json())

const dbPath = path.join(__dirname, 'covid19India.db')
let db = null

const initializeDB = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}

initializeDB()

const convertStateToResponse = dbObj => ({
  stateId: dbObj.state_id,
  stateName: dbObj.state_name,
  population: dbObj.population,
})

const convertDistrictToResponse = dbObj => ({
  districtId: dbObj.district_id,
  districtName: dbObj.district_name,
  stateId: dbObj.state_id,
  cases: dbObj.cases,
  cured: dbObj.cured,
  active: dbObj.active,
  deaths: dbObj.deaths,
})

// api 1

app.get('/states/', async (req, res) => {
  const getStates = `select * from state`
  const result = await db.all(getStates)
  res.send(result.map(i => convertStateToResponse(i)))
})

// api 2
app.get('/states/:stateId/', async (req, res) => {
  const {stateId} = req.params
  const getStateDetails = `select * from state where state_id=${stateId}`
  const result = await db.get(getStateDetails)
  res.send(convertStateToResponse(result))
})

// api 3
app.post('/districts/', async (req, res) => {
  const {districtName, stateId, cases, cured, active, deaths} = req.body
  const addDistrict = `insert into district(district_name,state_id,cases,cured,active,deaths)
  VALUES ('${districtName}', ${stateId}, ${cases}, ${cured}, ${active}, ${deaths})
  `
  await db.run(addDistrict)
  res.send('District Successfully Added')
})

// api 4

app.get('/districts/:districtId/', async (req, res) => {
  const {districtId} = req.params
  const getDistDetails = `select * from district where district_id=${districtId}`
  const result = await db.get(getDistDetails)
  res.send(convertDistrictToResponse(result))
})

// api 5
app.delete('/districts/:districtId/', async (req, res) => {
  const {districtId} = req.params
  const delQuery = `delete from district where district_id=${districtId}`
  await db.run(delQuery)
  res.send('District Removed')
})

// api 6
app.put('/districts/:districtId/', async (req, res) => {
  const {districtId} = req.params
  const {districtName, stateId, cases, cured, active, deaths} = req.body
  const updateDist = `update district 
  set
      district_name = '${districtName}',
      state_id = ${stateId},
      cases = ${cases},
      cured = ${cured},
      active = ${active},
      deaths = ${deaths}
  where district_id=${districtId}`
  const result = await db.run(updateDist)
  res.send('District Details Updated')
})

// api 7
app.get('/states/:stateId/stats/', async (req, res) => {
  const {stateId} = req.params
  const getStateDetail = `SELECT
      SUM(cases) AS totalCases,
      SUM(cured) AS totalCured,
      SUM(active) AS totalActive,
      SUM(deaths) AS totalDeaths
    FROM district
    WHERE state_id = ${stateId}`
  const result = await db.get(getStateDetail)
  res.send(result)
})

// api 8
app.get('/districts/:districtId/details/', async (request, response) => {
  const {districtId} = request.params
  const getStateNameQuery = `
     SELECT
       state_name AS stateName
     FROM
       district NATURAL JOIN state
     WHERE 
       district_id = ${districtId};`
  const state = await db.get(getStateNameQuery)
  response.send(state)
})
module.exports = app

// const express = require('express')
// const path = require('path')
// const {open} = require('sqlite')
// const sqlite3 = require('sqlite3')
// const app = express()

// app.use(express.json())

// const dbPath = path.join(__dirname, 'covid19India.db')
// let db = null

// const initializeDB = async () => {
//   try {
//     db = await open({
//       filename: dbPath,
//       driver: sqlite3.Database,
//     })
//   } catch (e) {
//     console.log(`DB Error: ${e.message}`)
//     process.exit(1)
//   }
// }
// initializeDB()

// // Utility functions
// const convertStateToResponse = dbObj => ({
//   stateId: dbObj.state_id,
//   stateName: dbObj.state_name,
//   population: dbObj.population,
// })

// const convertDistrictToResponse = dbObj => ({
//   districtId: dbObj.district_id,
//   districtName: dbObj.district_name,
//   stateId: dbObj.state_id,
//   cases: dbObj.cases,
//   cured: dbObj.cured,
//   active: dbObj.active,
//   deaths: dbObj.deaths,
// })

// // API 1
// app.get('/states/', async (req, res) => {
//   const query = `SELECT * FROM state ORDER BY state_id;`
//   const result = await db.all(query)
//   res.send(result.map(convertStateToResponse))
// })

// // API 2
// app.post('/districts/', async (req, res) => {
//   const {districtName, stateId, cases, cured, active, deaths} = req.body
//   const query = `
//     INSERT INTO district (district_name, state_id, cases, cured, active, deaths)
//     VALUES ('${districtName}', ${stateId}, ${cases}, ${cured}, ${active}, ${deaths});`
//   await db.run(query)
//   res.send('District Successfully Added')
// })

// // API 3
// app.get('/states/:stateId/', async (req, res) => {
//   const {stateId} = req.params
//   const query = `SELECT * FROM state WHERE state_id = ${stateId};`
//   const result = await db.get(query)
//   res.send(convertStateToResponse(result))
// })

// // API 4
// app.put('/districts/:districtId/', async (req, res) => {
//   const {districtId} = req.params
//   const {districtName, stateId, cases, cured, active, deaths} = req.body
//   const query = `
//     UPDATE district
//     SET
//       district_name = '${districtName}',
//       state_id = ${stateId},
//       cases = ${cases},
//       cured = ${cured},
//       active = ${active},
//       deaths = ${deaths}
//     WHERE district_id = ${districtId};`
//   await db.run(query)
//   res.send('District Details Updated')
// })

// // API 5
// app.delete('/districts/:districtId/', async (req, res) => {
//   const {districtId} = req.params
//   const query = `DELETE FROM district WHERE district_id = ${districtId};`
//   await db.run(query)
//   res.send('District Removed')
// })

// // API 6
// app.get('/districts/:districtId/', async (req, res) => {
//   const {districtId} = req.params
//   const query = `SELECT * FROM district WHERE district_id = ${districtId};`
//   const result = await db.get(query)
//   res.send(convertDistrictToResponse(result))
// })

// // API 7
// app.get('/states/:stateId/stats/', async (req, res) => {
//   const {stateId} = req.params
//   const query = `
//     SELECT
//       SUM(cases) AS totalCases,
//       SUM(cured) AS totalCured,
//       SUM(active) AS totalActive,
//       SUM(deaths) AS totalDeaths
//     FROM district
//     WHERE state_id = ${stateId};`
//   const result = await db.get(query)
//   res.send(result)
// })

// // API 8
// app.get('/districts/:districtId/details/', async (req, res) => {
//   const {districtId} = req.params
//   const getStateIdQuery = `SELECT state_id FROM district WHERE district_id = ${districtId};`
//   const district = await db.get(getStateIdQuery)

//   const getStateNameQuery = `SELECT state_name AS stateName FROM state WHERE state_id = ${district.state_id};`
//   const result = await db.get(getStateNameQuery)
//   res.send(result)
// })

// module.exports = app
