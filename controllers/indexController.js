import { getFullName } from "../db/queries.js"

export async function renderIndex(req, res) {
  res.render('index', {
    user: req.user,
    fullname: 'Anthony Vauthier'
  })
};