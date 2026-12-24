// Model option: leaves the password out whenever a record is sent in a reply.
// The server's own code can still read `record.password`.
export const hidePassword = {
  transform: (record, json) => {
    delete json.password
    return json
  }
}
