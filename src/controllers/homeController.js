export function showHomePage(_request, response) {
  response.render("index", {user: _request.user});
}
