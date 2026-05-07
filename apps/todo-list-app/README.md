# Todo-list App

This app shows an input field. Upon submitting the text gets added to a list. Each item in the list can be removed too.

It stores the state right in the HTML: the `ul`-`li` elements contain the state. The remove button does not keep a reference to the list item, rather it finds it dynamically on click.
